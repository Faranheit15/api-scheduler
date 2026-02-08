import logging
import sys

def setup_logging():
    log_format = "%(asctime)s | %(levelname)-8s | %(message)s"
    date_format = "%Y-%m-%d %H:%M:%S"

    # Configure the root logger
    logging.basicConfig(
        level=logging.INFO,
        format=log_format,
        datefmt=date_format,
        handlers=[logging.StreamHandler(sys.stdout)],
        force=True # This overrides existing configurations
    )

    # Hijack uvicorn loggers to use our format
    for logger_name in ("uvicorn", "uvicorn.error", "uvicorn.access"):
        log = logging.getLogger(logger_name)
        log.handlers = [] # Clear existing handlers
        log.propagate = True # Send logs up to the root logger we just configured

logger = logging.getLogger("app")