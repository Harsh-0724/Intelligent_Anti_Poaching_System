from passlib.context import CryptContext
import psycopg2

# Setup the encryption tool
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Define user and password
username = "admin"
raw_password = "admin123"

# Generate a NEW hash using your CURRENT libraries
hashed_password = pwd_context.hash(raw_password)
print(f"Generated New Hash: {hashed_password}")

# Update the database
conn = psycopg2.connect("dbname=antipoaching user=postgres password=admin host=localhost")
cursor = conn.cursor()

cursor.execute("DELETE FROM users WHERE username = 'admin';")
cursor.execute("INSERT INTO users (username, password_hash) VALUES (%s, %s)", (username, hashed_password))

conn.commit()
conn.close()
print("✅ User admin reset successfully.")