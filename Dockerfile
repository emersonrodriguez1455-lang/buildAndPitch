# API liviana. La web vive en Vercel. Sin PyTorch: la 2ª opinión
# solo arranca si en el futuro se monta un ONNX (ver docs/model-report.md).
FROM python:3.11-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    APP_ENV=production \
    DEBUG=false \
    AUTO_LOAD_MODEL=false \
    HOST=0.0.0.0 \
    PORT=8000 \
    CORS_ORIGINS=*
WORKDIR /app
COPY backend/requirements-slim.txt /tmp/requirements.txt
RUN pip install --upgrade pip && pip install -r /tmp/requirements.txt && pip uninstall -y pytest pytest-asyncio || true
COPY backend/ /app/
RUN mkdir -p /app/data /app/uploads && chmod -R a+rwX /app/data /app/uploads
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=5 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=5)"
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
