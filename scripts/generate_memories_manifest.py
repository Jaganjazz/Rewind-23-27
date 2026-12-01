import os
import json
import hashlib
from datetime import datetime
from PIL import Image, ExifTags, ImageOps

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MEMORIES_DIR = os.path.join(PROJECT_ROOT, 'public', 'images', 'memories')
THUMB_DIR = os.path.join(PROJECT_ROOT, 'public', 'images', 'thumbnails')
OUTPUT_FILE = os.path.join(PROJECT_ROOT, 'src', 'data', 'memories.json')

SUPPORTED_EXTS = {'.jpg', '.jpeg', '.png', '.webp', '.avif'}

CATEGORIES = [
    'Group photos',
    'Selfies',
    'College memories',
    'Events',
    'Trips',
    'Celebrations',
    'Candid moments',
    'Individual photographs'
]

def format_bytes(size):
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size < 1024.0:
            return f"{size:.1f} {unit}" if unit != 'B' else f"{size} B"
        size /= 1024.0
    return f"{size:.1f} TB"

def clean_exif_val(val):
    if isinstance(val, bytes):
        try:
            return val.decode('utf-8', errors='ignore').strip('\x00')
        except Exception:
            return str(val)
    return str(val).strip('\x00')

def detect_orientation(width, height):
    if not width or not height:
        return None
    ratio = width / height
    if ratio > 1.05:
        return 'landscape'
    elif ratio < 0.95:
        return 'portrait'
    return 'square'

def generate_thumbnail_if_needed(abs_path, filename):
    os.makedirs(THUMB_DIR, exist_ok=True)
    thumb_path = os.path.join(THUMB_DIR, filename)
    if os.path.exists(thumb_path) and os.path.getsize(thumb_path) > 0:
        return f"/images/thumbnails/{filename}"
    try:
        with Image.open(abs_path) as img:
            img = ImageOps.exif_transpose(img)
            if img.mode != 'RGB':
                img = img.convert('RGB')
            img.thumbnail((640, 640), Image.Resampling.LANCZOS)
            img.save(thumb_path, 'JPEG', quality=82, optimize=True)
            return f"/images/thumbnails/{filename}"
    except Exception as e:
        print(f"Warning: could not generate thumbnail for {filename}: {e}")
        return None

def scan():
    if not os.path.exists(MEMORIES_DIR):
        print(f"Error: {MEMORIES_DIR} does not exist.")
        return

    all_files = []
    for root, dirs, files in os.walk(MEMORIES_DIR):
        for f in sorted(files):
            ext = os.path.splitext(f)[1].lower()
            if ext in SUPPORTED_EXTS and not f.startswith('.'):
                abs_path = os.path.join(root, f)
                rel_path = os.path.relpath(abs_path, MEMORIES_DIR)
                all_files.append((f, abs_path, rel_path, ext))

    print(f"Scanning {len(all_files)} photographs...")

    # Load existing manifest if present to preserve manual edits/categories
    existing_entries_by_hash = {}
    existing_entries_by_filename = {}
    if os.path.exists(OUTPUT_FILE):
        try:
            with open(OUTPUT_FILE, 'r', encoding='utf-8') as f:
                prev_data = json.load(f)
                for item in prev_data:
                    if item.get('fileHash'):
                        existing_entries_by_hash[item['fileHash']] = item
                    if item.get('filename'):
                        existing_entries_by_filename[item['filename']] = item
        except Exception as e:
            print(f"Notice: previous manifest not loaded: {e}")

    hashes = {}
    entries = []
    duplicate_count = 0
    metadata_count = 0

    for idx, (filename, abs_path, rel_path, ext) in enumerate(all_files, start=1):
        mem_id = f"mem-{idx:03d}"
        file_size = os.path.getsize(abs_path)
        is_empty = (file_size == 0)

        with open(abs_path, 'rb') as fp:
            file_hash = hashlib.sha256(fp.read()).hexdigest()

        is_duplicate = False
        duplicate_of = None

        if file_hash in hashes:
            is_duplicate = True
            duplicate_of = hashes[file_hash]
            duplicate_count += 1
        else:
            hashes[file_hash] = mem_id

        width = None
        height = None
        aspect_ratio = None
        orientation = None
        thumbnail = None
        file_format = ext.replace('.', '').upper()
        if file_format == 'JPG':
            file_format = 'JPEG'

        date_taken = None
        exif_data = None

        if not is_empty:
            try:
                with Image.open(abs_path) as img:
                    width, height = img.size
                    aspect_ratio = round(width / height, 4) if height > 0 else None
                    orientation = detect_orientation(width, height)
                    if img.format:
                        file_format = img.format

                    raw_exif = img.getexif()
                    if raw_exif:
                        cleaned = {}
                        for tag_id, val in raw_exif.items():
                            tag_name = ExifTags.TAGS.get(tag_id, str(tag_id))
                            cleaned[tag_name] = clean_exif_val(val)
                        if cleaned:
                            exif_data = cleaned
                            metadata_count += 1
                            raw_date = cleaned.get('DateTimeOriginal') or cleaned.get('DateTime')
                            if raw_date:
                                try:
                                    dt = datetime.strptime(raw_date.strip(), '%Y:%m:%d %H:%M:%S')
                                    date_taken = dt.strftime('%Y-%m-%dT%H:%M:%S')
                                except Exception:
                                    date_taken = str(raw_date)
                thumbnail = generate_thumbnail_if_needed(abs_path, filename)
            except Exception as e:
                print(f"Warning: could not parse image data for {filename}: {e}")

        # Check if existing manual category/chapter was assigned
        prev = existing_entries_by_filename.get(filename) or existing_entries_by_hash.get(file_hash)
        prev_category = prev.get('category') if prev else None
        prev_chapter = prev.get('chapter') if prev else None
        prev_caption = prev.get('caption') if prev else None
        prev_order = prev.get('order') if prev and 'order' in prev else idx

        src_path = f"/images/memories/{rel_path}".replace('\\', '/')

        entry = {
            "id": mem_id,
            "order": prev_order,
            "filename": filename,
            "src": src_path,
            "thumbnail": thumbnail,
            "relativePath": rel_path.replace('\\', '/'),
            "width": width,
            "height": height,
            "orientation": orientation,
            "aspectRatio": aspect_ratio,
            "fileSize": file_size,
            "fileSizeFormatted": format_bytes(file_size),
            "fileFormat": file_format,
            "fileHash": file_hash,
            "isEmpty": is_empty,
            "isDuplicate": is_duplicate,
            "duplicateOf": duplicate_of,
            "dateTaken": date_taken,
            "chapter": prev_chapter,
            "category": prev_category,
            "caption": prev_caption,
            "exif": exif_data
        }

        entries.append(entry)

    # Sort entries by order
    entries.sort(key=lambda x: x.get('order', 99999))

    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(entries, f, indent=2, ensure_ascii=False)

    print(f"Manifest saved to {OUTPUT_FILE} ({len(entries)} items).")
    print(f"Total duplicates: {duplicate_count}")
    print(f"EXIF metadata: {metadata_count}")

if __name__ == '__main__':
    scan()
