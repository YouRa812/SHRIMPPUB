"""Refresh the football block. Run from cron with the public JSON path."""

import argparse
import json
import os
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

BASE_URL = "https://sportscore.com/api/widget/"
LEAGUE = "english-conference-north-division"
TEAM = "morecambe"


def fetch(endpoint, source, **params):
    url = f"{BASE_URL}{endpoint}/?" + urlencode({"sport": "football", "src": source, **params})
    request = Request(url, headers={"Accept": "application/json", "User-Agent": "ShrimpPub football snapshot"})
    with urlopen(request, timeout=15) as response:
        return json.load(response)


def match_date(match):
    return datetime.fromisoformat(match["time"].replace("Z", "+00:00"))


def format_match(match):
    return {
        "date": match_date(match).isoformat(),
        "homeTeam": match["home"],
        "awayTeam": match["away"],
        "homeScore": int(match["home_score"]) if match["status"] == "finished" else None,
        "awayScore": int(match["away_score"]) if match["status"] == "finished" else None,
        "homeBadge": match.get("home_logo"),
        "awayBadge": match.get("away_logo"),
        "isMorecambeHome": match["home_slug"] == TEAM,
        "competition": ("National League North" if match.get("competition_slug") == LEAGUE
                        else match.get("competition") or ""),
        "status": "FT" if match["status"] == "finished" else "",
    }


def refresh(source):
    standings = fetch("standings", source, slug=LEAGUE)
    team = fetch("team", source, slug=TEAM, limit=12)
    rows = max((table["rows"] for table in standings["tables"]), key=len)
    if len(rows) != 24 or sum(row["team_slug"] == TEAM for row in rows) != 1:
        raise ValueError("Incomplete National League North table")

    now = datetime.now(timezone.utc)
    fixtures = [match for match in team["matches"]
                if TEAM in (match.get("home_slug"), match.get("away_slug"))]
    finished = sorted(
        (match for match in fixtures if match.get("competition_slug") == LEAGUE
         and match["status"] == "finished"
         and str(match["home_score"]).isdigit() and str(match["away_score"]).isdigit()),
        key=match_date, reverse=True,
    )
    if not finished:
        raise ValueError("No finished Morecambe league matches")
    upcoming = min(
        (match for match in fixtures if match["status"] == "upcoming" and match_date(match) > now),
        key=match_date, default=None,
    )

    return {
        "updatedAt": now.isoformat(timespec="seconds"),
        "matches": [format_match(match) for match in finished[:3]],
        "nextMatch": format_match(upcoming) if upcoming else None,
        "standings": [
            {"position": int(row["pos"]), "team": row["team"], "slug": row["team_slug"],
             "played": int(row["p"]), "won": int(row["w"]), "drawn": int(row["d"]),
             "lost": int(row["l"]), "goalDifference": int(row["gd"]), "points": int(row["pts"])}
            for row in sorted(rows, key=lambda row: int(row["pos"]))
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--source", default="shrimppub.vercel.app")
    args = parser.parse_args()
    temp_path = None
    try:
        payload = refresh(args.source)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=args.output.parent,
                                         delete=False) as temp:
            temp_path = Path(temp.name)
            json.dump(payload, temp, ensure_ascii=False, indent=2)
            temp.write("\n")
        os.chmod(temp_path, 0o644)
        os.replace(temp_path, args.output)
    except (OSError, KeyError, ValueError, TypeError) as error:
        print(f"Football snapshot unchanged: {error}", file=sys.stderr)
        return 1
    finally:
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
