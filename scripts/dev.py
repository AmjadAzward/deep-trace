"""Run both loopback services, forwarding shutdown to both process groups."""

import os
import signal
import subprocess
import sys
import time


def main():
    services = []

    def stop(*args):
        raise KeyboardInterrupt

    signal.signal(signal.SIGTERM, stop)
    try:
        for cmd in [
            [sys.executable, "-m", "uvicorn", "backend.app.main:app", "--host", "127.0.0.1"],
            ["npm", "--prefix", "frontend", "run", "dev", "--", "--hostname", "127.0.0.1"],
        ]:
            services.append(subprocess.Popen(cmd, start_new_session=True))
        while all(p.poll() is None for p in services):
            time.sleep(0.5)
        raise SystemExit("One service stopped. Inspect logs above.")
    except KeyboardInterrupt:
        pass
    finally:
        for p in services:
            if p.poll() is None:
                os.killpg(p.pid, signal.SIGTERM)


if __name__ == "__main__":
    main()
