import redis
import datetime

def start_monitor():
    # Connect to the local Redis server
    r = redis.Redis(host='localhost', port=6379, db=0)
    
    print("------------------------------------------------")
    print("   🔴 LIVE REDIS LOG STREAM (Press Ctrl+C to stop)")
    print("------------------------------------------------")
    print("Waiting for database activity...")

    try:
        # The monitor() command listens to ALL requests coming into Redis
        with r.monitor() as m:
            for command in m.listen():
                # Get current time
                now = datetime.datetime.now().strftime("%H:%M:%S")
                
                # 'command' is a dictionary. We want the actual command string.
                cmd_data = command.get('command', '')
                
                # Make it look like a system log
                print(f"[{now}] COMMAND EXECUTED: {cmd_data}")
                
    except redis.exceptions.ConnectionError:
        print("\n❌ ERROR: Could not connect to Redis. Is the server running?")
    except KeyboardInterrupt:
        print("\n🛑 Monitor stopped by user.")

if __name__ == "__main__":
    start_monitor()