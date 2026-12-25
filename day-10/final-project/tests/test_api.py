import csv, unittest
from fastapi.testclient import TestClient
from backend.main import app, ROOT, snapshot


class ForecastTests(unittest.TestCase):
    client = TestClient(app)
    base = dict(
        cleanliness_score=8,
        odor_score=2,
        waste_level=30,
        complaints=1,
        footfall=250,
        hours_since_cleaning=4,
    )

    def test_dashboard(self):
        data = self.client.get("/api/dashboard").json()
        self.assertEqual(len(data["series"]), 30)
        self.assertEqual(len(data["facilities"]), 48)
        for day in data["series"]:
            self.assertEqual(day["low"] + day["moderate"] + day["high"], 48)
        self.assertEqual(self.client.get("/health").json()["status"], "ok")
        self.assertEqual(len(self.client.get("/api/facilities/FC-101").json()), 30)
        self.assertEqual(self.client.get("/api/facilities/unknown").status_code, 404)

    def test_scoring(self):
        low = self.client.post("/api/predict", json=self.base).json()
        high = self.client.post(
            "/api/predict",
            json={
                **self.base,
                "waste_level": 95,
                "odor_score": 9,
                "cleanliness_score": 2,
            },
        ).json()
        self.assertEqual((low["risk"], high["risk"]), ("Low", "High"))
        self.assertEqual(len(high["drivers"]), 6)
        self.assertTrue(high["predicted_failure"])

    def test_validation(self):
        for patch in [
            {"complaints": 1.1},
            {"footfall": -1},
            {"odor_score": 11},
            {"foo": 1},
            {"hours_since_cleaning": 169},
            {"cleanliness_score": "7"},
            {"footfall": True},
            {"waste_level": 101},
        ]:
            self.assertEqual(
                self.client.post(
                    "/api/predict", json={**self.base, **patch}
                ).status_code,
                422,
            )
        self.assertEqual(self.client.post("/api/predict", json={}).status_code, 422)

    def test_web(self):
        for url in [
            "/",
            "/style.css",
            "/app.js",
            "/docs",
            "/openapi.json",
            "/figures/trend.png",
            "/api/model",
        ]:
            self.assertEqual(self.client.get(url).status_code, 200, url)

    def test_holdout_parity(self):
        from backend.main import MODEL, predict

        measured = {
            (r["facility_id"], day): r for day, rows in snapshot().items() for r in rows
        }
        with (ROOT / "ml/predictions.csv").open() as stream:
            examples = list(csv.DictReader(stream))
        self.assertEqual(len(examples), 720)
        for row in examples:
            inputs = measured[row["facility_id"], row["inspection_date"]]
            self.assertAlmostEqual(
                predict(inputs, MODEL)["probability"],
                float(row["Logistic regression"]),
                places=10,
            )


if __name__ == "__main__":
    unittest.main()
