import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend"))

from hse.main import app
from mangum import Mangum

handler = Mangum(app, lifespan="off")
