from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
import redis
import json
import random
import datetime
import numpy as np
from sklearn.cluster import KMeans
from passlib.context import CryptContext

app = FastAPI()

# --- SECURITY CONFIG ---
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- DATABASE CONNECTION ---
try:
    db_conn = psycopg2.connect("dbname=antipoaching user=postgres password=admin host=localhost")
    cache = redis.Redis(host='localhost', port=6379, db=0)
except Exception as e:
    print("DB Connection Error:", e)

# --- SIMULATION SETTINGS ---
# Center of Cubbon Park (approx)
PARK_LAT = 12.9750
PARK_LON = 77.5920

# --- AUTHENTICATION ---
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

@app.post("/token")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    cursor = db_conn.cursor()
    cursor.execute("SELECT password_hash FROM users WHERE username = %s", (form_data.username,))
    result = cursor.fetchone()
    cursor.close()

    if not result or not verify_password(form_data.password, result[0]):
        raise HTTPException(status_code=400, detail="Incorrect username or password")
    
    return {"access_token": form_data.username, "token_type": "bearer"}

# --- LIVE DATA ENDPOINTS ---

@app.get("/api/alerts")
def get_recent_alerts():
    """Fetches the 5 most recent incidents for the sidebar."""
    cursor = db_conn.cursor()
    cursor.execute("""
        SELECT description, to_char(timestamp, 'HH24:MI:SS') 
        FROM incidents 
        ORDER BY timestamp DESC 
        LIMIT 5
    """)
    rows = cursor.fetchall()
    cursor.close()
    
    alerts = [{"message": row[0], "time": row[1]} for row in rows]
    return alerts

@app.post("/api/simulate-event")
def trigger_simulation():
    """Generates a random incident near the park center."""
    # 1. Randomize location slightly (Jitter)
    lat_offset = random.uniform(-0.005, 0.005)
    lon_offset = random.uniform(-0.005, 0.005)
    new_lat = PARK_LAT + lat_offset
    new_lon = PARK_LON + lon_offset
    
    # 2. Randomize Event Type
    events = [
        ('Gunshot (Acoustic)', 'gunshot'),
        ('Motion Detected (Sector 4)', 'motion'),
        ('Unidentified Drone', 'drone'),
        ('Snare Trap Found', 'trap')
    ]
    chosen_event = random.choice(events)
    
    # 3. Insert into DB
    cursor = db_conn.cursor()
    query = """
        INSERT INTO incidents (description, event_type, location, timestamp) 
        VALUES (%s, %s, ST_SetSRID(ST_MakePoint(%s, %s), 4326), NOW());
    """
    cursor.execute(query, (chosen_event[0], chosen_event[1], new_lon, new_lat))
    db_conn.commit()
    cursor.close()
    
    # 4. Clear Cache so map updates instantly
    cache.delete("ml_risk_map")
    
    return {"status": "New Threat Simulated", "loc": [new_lat, new_lon]}

@app.get("/api/heatmap")
def get_intelligent_risk_map():
    # Check Redis
    cached_data = cache.get("ml_risk_map")
    if cached_data:
        return json.loads(cached_data)

    # Fetch Data
    cursor = db_conn.cursor()
    cursor.execute("SELECT ST_X(location), ST_Y(location) FROM incidents")
    rows = cursor.fetchall()
    cursor.close()
    
    if not rows: return {"type": "FeatureCollection", "features": []}

    # Run K-Means AI
    coords = np.array(rows)
    # If less than 3 points, just show them as is. If more, cluster them.
    if len(coords) >= 3:
        kmeans = KMeans(n_clusters=min(3, len(coords)), random_state=0).fit(coords)
        centers = kmeans.cluster_centers_
    else:
        centers = coords

    features = []
    for center in centers:
        features.append({
            "type": "Feature",
            "properties": {"risk_score": 0.95},
            "geometry": {"type": "Point", "coordinates": [center[0], center[1]]}
        })

    geojson_result = {"type": "FeatureCollection", "features": features}
    cache.setex("ml_risk_map", 5, json.dumps(geojson_result)) # Cache for only 5 seconds for live feel
    return geojson_result

@app.post("/api/generate-route")
def generate_patrol_route(start_lat: float, start_lon: float):
    """
    COLOR-CODED ROUTING ENGINE:
    1. Clusters threats.
    2. Identifies the 'Severity' of each cluster (Gunshot=Red, Motion=Orange).
    3. Returns a MULTI-COLORED path (segments).
    """
    cursor = db_conn.cursor()
    # Fetch Location AND Event Type
    cursor.execute("SELECT ST_X(location), ST_Y(location), event_type FROM incidents")
    rows = cursor.fetchall()
    cursor.close()
    
    if not rows:
        return {"type": "FeatureCollection", "features": []}

    # 1. Prepare Data for Clustering
    coords = np.array([[r[0], r[1]] for r in rows])
    types = [r[2] for r in rows] # Keep track of types
    
    # 2. Run K-Means
    num_clusters = min(3, len(coords))
    if num_clusters < 1: return {"type": "FeatureCollection", "features": []}
    
    kmeans = KMeans(n_clusters=num_clusters, random_state=0).fit(coords)
    centers = kmeans.cluster_centers_

    # 3. Define Severity Colors
    def get_color(event_type):
        if 'gunshot' in event_type.lower(): return '#ff0000' # RED (Critical)
        if 'drone' in event_type.lower(): return '#ffaa00'   # ORANGE (High)
        if 'motion' in event_type.lower(): return '#ffff00'  # YELLOW (Medium)
        return '#00ff00'                                     # GREEN (Low)

    # 4. Map Clusters to Colors
    # (We assume the cluster takes the color of the closest actual incident)
    cluster_targets = []
    for center in centers:
        # Find nearest original point to this cluster center
        dists = np.linalg.norm(coords - center, axis=1)
        nearest_idx = np.argmin(dists)
        target_color = get_color(types[nearest_idx])
        cluster_targets.append({'loc': center, 'color': target_color})

    # 5. Build the Segmented Path (Greedy Sort)
    current_loc = np.array([start_lon, start_lat])
    features = []
    
    while len(cluster_targets) > 0:
        # Find nearest target
        dists = [np.linalg.norm(np.array(t['loc']) - current_loc) for t in cluster_targets]
        nearest_idx = np.argmin(dists)
        target = cluster_targets.pop(nearest_idx)
        
        # Create a Line Segment from Current -> Target
        segment = {
            "type": "Feature",
            "properties": {"color": target['color']}, # <--- COLOR PROPERTY
            "geometry": {
                "type": "LineString",
                "coordinates": [
                    [current_loc[0], current_loc[1]], 
                    [target['loc'][0], target['loc'][1]]
                ]
            }
        }
        features.append(segment)
        current_loc = target['loc']

    return {
        "type": "FeatureCollection",
        "features": features
    }