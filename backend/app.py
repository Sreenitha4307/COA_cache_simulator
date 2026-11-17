from flask import Flask, request, jsonify, send_from_directory
import subprocess
import os
import time

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")
ALGORITHM_DIR = os.path.join(BASE_DIR, "algorithms")

app = Flask(
    __name__,
    static_folder=FRONTEND_DIR,
    static_url_path="/static"
)

ALGORITHMS = {
    "FIFO": "fifo.exe",
    "LRU": "lru.exe",
    "LFU": "lfu.exe",
    "MRU": "mru.exe"
}


@app.route("/")
def home():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/simulate", methods=["POST"])
def simulate():

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request"}), 400

    algorithm = data.get("algorithm")
    pages = data.get("pages")
    capacity = data.get("capacity")

    if algorithm not in ALGORITHMS:
        return jsonify({"error": "Invalid algorithm"}), 400

    if not isinstance(pages, list) or not pages:
        return jsonify({"error": "Invalid page sequence"}), 400

    if len(pages) > 100 or any(
        type(p) is not int or p < 0 for p in pages
    ):
        return jsonify({"error": "Invalid page references"}), 400

    if (
        type(capacity) is not int
        or capacity < 1
        or capacity > 20
    ):
        return jsonify({"error": "Invalid cache size"}), 400

    executable = os.path.join(
        ALGORITHM_DIR,
        ALGORITHMS[algorithm]
    )

    if not os.path.isfile(executable):
        return jsonify({"error": "Compile the C program first"}), 500

    input_data = (
        f"{len(pages)}\n"
        + " ".join(map(str, pages))
        + f"\n{capacity}\n"
    )

    try:

        start_time = time.perf_counter()

        result = subprocess.run(
            [executable],
            input=input_data,
            capture_output=True,
            text=True,
            timeout=5
        )

        end_time = time.perf_counter()

        execution_time = (end_time - start_time) * 1000

        if result.returncode != 0:
            return jsonify({
                "error": result.stderr or "Simulation failed"
            }), 500

        output = result.stdout

        hits = int(
            output.split("Total Hits:")[1].splitlines()[0].strip()
        )

        misses = int(
            output.split("Total Misses:")[1].splitlines()[0].strip()
        )

        return jsonify({
            "algorithm": algorithm,
            "hits": hits,
            "misses": misses,
            "hit_ratio": round(hits / len(pages), 3),
            "miss_ratio": round(misses / len(pages), 3),
            "execution_time": round(execution_time, 4),
            "details": output
        })

    except subprocess.TimeoutExpired:
        return jsonify({"error": "Simulation timed out"}), 500

    except (ValueError, IndexError):
        return jsonify({"error": "Could not parse output"}), 500

    except OSError as error:
        return jsonify({"error": str(error)}), 500


if __name__ == "__main__":
    app.run(debug=True)