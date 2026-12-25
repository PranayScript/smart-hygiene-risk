"""Exercise all three APIs using temporary records in a local demonstration database."""

from urllib.request import urlopen, Request
from urllib.error import HTTPError
import json, uuid, datetime


def call(path, method="GET", body=None, status=200):
    req = Request(
        "http://127.0.0.1:8100/api/" + path,
        data=json.dumps(body).encode() if body is not None else None,
        method=method,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
    )
    try:
        res = urlopen(req, timeout=10)
    except HTTPError as err:
        res = err
    with res:
        raw = res.read()
        assert res.status == status, (method, path, res.status, raw[:500])
        return json.loads(raw) if raw else None


def check():
    created = []
    try:
        user = call("inspectors")[0]["id"]
        site = {
            "name": "Sample " + uuid.uuid4().hex,
            "location": "South",
            "status": "Active",
        }
        identity = call("facilities", "POST", site, 201)["id"]
        path = f"facilities/{identity}"
        created.append(path)
        assert call(path)["name"] == site["name"]
        call(path, "PUT", {**site, "status": "Maintenance"})
        call("inspections", "POST", {}, 422)
        for resource, fields in [
            (
                "inspections",
                dict(
                    inspection_date=datetime.datetime.now(datetime.timezone.utc)
                    .date()
                    .isoformat(),
                    cleanliness_score=8,
                    odor_score=3,
                    waste_level=28,
                    notes="Test",
                ),
            ),
            ("complaints", dict(description="Test complaint", status="Open")),
        ]:
            body = dict(fields, facility_id=identity, user_id=user)
            item = call(resource, "POST", body, 201)
            link = f"{resource}/{item['id']}"
            created.append(link)
            assert call(link)["facility_id"] == identity
            assert len(call(resource + f"?facility_id={identity}")) == 1
            changes = (
                {"waste_level": 40}
                if resource == "inspections"
                else {"status": "Closed"}
            )
            updated = call(link, "PUT", {**body, **changes})
            assert all(updated[k] == v for k, v in changes.items())
        call(path, "DELETE", status=409)
    finally:
        for link in reversed(created):
            call(link, "DELETE", status=204)
            call(link, status=404)
    print("All three resources passed CRUD, validation and relationship checks.")


if __name__ == "__main__":
    check()
