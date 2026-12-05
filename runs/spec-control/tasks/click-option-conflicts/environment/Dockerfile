FROM python:3.12-bookworm
# GNU less is needed by click's own pager tests (tests/test_utils/test_echo_via_pager.py).
RUN apt-get update && apt-get install -y --no-install-recommends less && rm -rf /var/lib/apt/lists/*
WORKDIR /app
RUN git clone --quiet https://github.com/pallets/click.git /app \
 && git checkout --quiet cf19179e8e2fd54c601378cec9e0d21bb12b6fb1 \
 && git config user.email tasksmith@example.invalid && git config user.name tasksmith
RUN pip install --no-cache-dir -q -e . pytest==8.4.1
ENV PYTHONDONTWRITEBYTECODE=1
