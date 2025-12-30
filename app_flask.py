from flask import Flask, render_template, send_from_directory

app = Flask(__name__, static_folder="static", template_folder="templates")


@app.route("/")
def index():
    return render_template("index.html")


# Optional: explicit route for models (useful for debugging)
@app.route("/models/<path:filename>")
def serve_models(filename):
    return send_from_directory("static/models", filename)


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )
