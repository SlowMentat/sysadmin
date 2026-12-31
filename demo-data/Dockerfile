FROM python:3.12-slim
RUN pip install --no-cache-dir pillow==11.3.0 pymysql==1.1.1 cryptography==45.0.7
WORKDIR /app
COPY artwork.py seed.py ./
CMD ["python", "-u", "seed.py"]
