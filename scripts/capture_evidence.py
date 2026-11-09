# -*- coding: utf-8 -*-
import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EV = ROOT / "lab-evidence"
EV.mkdir(exist_ok=True)
PSQL = Path(r"C:\Program Files\PostgreSQL\17\bin\psql.exe")


def write(name: str, text: str) -> None:
    (EV / name).write_text(text, encoding="utf-8")


def run(cmd: list[str], env=None) -> str:
    use_shell = cmd[0] in {"npm", "npx", "node"}
    out = subprocess.run(
        " ".join(f'"{part}"' if " " in part else part for part in cmd) if use_shell else cmd,
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        env=env,
        shell=use_shell,
    )
    return (out.stdout or "") + (out.stderr or "")


def parse_database_url() -> tuple[str, str, str, str, str]:
    for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
        if line.startswith("DATABASE_URL="):
            value = line.split("=", 1)[1].strip().strip('"').strip("'")
            break
    else:
        raise SystemExit("DATABASE_URL not found")
    rest = value.split("://", 1)[1]
    user, after_user = rest.split(":", 1)
    password, after_pass = after_user.rsplit("@", 1)
    hostport, dbpart = after_pass.split("/", 1)
    host, port = hostport.split(":")
    database = dbpart.split("?", 1)[0]
    return user, password, host, port, database


def main() -> None:
    user, password, host, port, database = parse_database_url()
    env = os.environ.copy()
    env["PGPASSWORD"] = password

    write(
        "versions.txt",
        "\n".join(
            [
                run([str(PSQL), "--version"]).strip(),
                "node " + run(["node", "-v"]).strip(),
                "npm " + run(["npm", "-v"]).strip(),
                run(["npx", "prisma", "--version"]),
            ]
        ),
    )

    def psql(*args: str) -> str:
        return run([str(PSQL), "-h", host, "-p", port, "-U", user, "-d", database, *args], env)

    write(
        "select_role.txt",
        psql("-c", "SELECT current_database(), current_user, inet_server_port();"),
    )
    write(
        "tables.txt",
        psql(
            "-c",
            "SELECT table_name FROM information_schema.tables "
            "WHERE table_schema = 'public' ORDER BY table_name;",
        ),
    )
    write(
        "counts.txt",
        psql(
            "-c",
            'SELECT \'User\' AS table_name, count(*) FROM "User" '
            "UNION ALL SELECT 'StudyPlace', count(*) FROM \"StudyPlace\" "
            "UNION ALL SELECT 'FavoritePlace', count(*) FROM \"FavoritePlace\";",
        ),
    )
    write(
        "describe.txt",
        "\n".join(
            [
                psql("-c", '\\d "User"'),
                psql("-c", '\\d "StudyPlace"'),
                psql("-c", '\\d "FavoritePlace"'),
            ]
        ),
    )
    write("check-prisma.txt", run(["npx", "tsx", "scripts/check-prisma.ts"]))
    write("migrate-status.txt", run(["npx", "prisma", "migrate", "status"]))
    write("validate.txt", run(["npx", "prisma", "validate"]))
    write("generate.txt", run(["npx", "prisma", "generate"]))
    write("vitest.txt", run(["npm", "run", "test:unit"]))
    write("playwright.txt", run(["npm", "run", "test:e2e"]))
    write("lint.txt", run(["npm", "run", "lint"]))
    print("evidence ready")


if __name__ == "__main__":
    main()
