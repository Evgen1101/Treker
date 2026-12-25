FROM python:3.12-alpine

WORKDIR /app
COPY index.html css/ js/ assets/ ./

ENV PYTHONUNBUFFERED=1
EXPOSE 8000

CMD ["sh", "-c", "python -m http.server ${PORT:-8000} --bind 0.0.0.0"]
