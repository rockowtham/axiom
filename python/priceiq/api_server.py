"""
AXIOM · PRICEIQ local API server (port 5174).
Serves latest result to renderer and accepts POST from orchestrator.
"""

import json
from pathlib import Path
from flask import Flask, request, jsonify

app = Flask(__name__)
RESULTS: dict = {}
RESULT_FILE = Path(__file__).resolve().parent / "last_result.json"


def load_result():
    global RESULTS
    if RESULT_FILE.exists():
        try:
            with open(RESULT_FILE) as f:
                data = json.load(f)
                ticker = data.get("ticker", "")
                if ticker:
                    RESULTS[ticker] = data
        except Exception:
            pass


@app.route("/result", methods=["GET", "POST"])
def result():
    if request.method == "POST":
        data = request.get_json()
        if data and data.get("ticker"):
            RESULTS[data["ticker"]] = data
            with open(RESULT_FILE, "w") as f:
                json.dump(data, f, indent=2)
            return jsonify({"ok": True})
    load_result()
    return jsonify(list(RESULTS.keys()))


@app.route("/result/<ticker>")
def result_ticker(ticker):
    load_result()
    t = ticker.upper()
    if t in RESULTS:
        return jsonify(RESULTS[t])
    if RESULT_FILE.exists():
        try:
            with open(RESULT_FILE) as f:
                data = json.load(f)
                if data.get("ticker", "").upper() == t:
                    return jsonify(data)
        except Exception:
            pass
    return jsonify(None), 404


if __name__ == "__main__":
    load_result()
    app.run(host="127.0.0.1", port=5174, debug=False)
