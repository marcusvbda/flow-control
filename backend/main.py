from fastapi import FastAPI

app = FastAPI(title="FlowControl")


@app.get("/api/hello")
def hello() -> dict[str, str]:
    return {"message": "Hello World"}
