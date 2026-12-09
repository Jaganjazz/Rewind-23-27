import os
import json
import re
import struct

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BASE_DIR = os.path.join(PROJECT_ROOT, 'public', 'images', 'photos', 'updated timeline ')
OUTPUT_FILE = os.path.join(PROJECT_ROOT, 'src', 'data', 'folderManifest.json')

def natural_sort_key(filename):
    return [int(part) if part.isdigit() else part.lower() for part in re.split(r'(\d+)', filename)]

def get_image_size(filepath):
    ext = os.path.splitext(filepath)[1].lower()
    try:
        with open(filepath, 'rb') as f:
            head = f.read(24)
            if ext == '.png' and len(head) >= 24 and head[:8] == b'\x89PNG\r\n\x1a\n':
                w, h = struct.unpack('>II', head[16:24])
                return w, h
            f.seek(0)
            data = f.read(2)
            if data != b'\xff\xd8':
                return None, None
            while True:
                marker_bytes = f.read(2)
                if len(marker_bytes) < 2:
                    break
                marker, = struct.unpack('>H', marker_bytes)
                if marker in (0xffc0, 0xffc2):
                    f.read(3)
                    h, w = struct.unpack('>HH', f.read(4))
                    return w, h
                elif marker in (0xffda, 0xffff):
                    break
                else:
                    len_bytes = f.read(2)
                    if len(len_bytes) < 2:
                        break
                    length, = struct.unpack('>H', len_bytes)
                    f.read(length - 2)
    except Exception:
        pass
    return None, None

def format_bytes(size):
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size < 1024.0:
            return f"{size:.1f} {unit}" if unit != 'B' else f"{size} B"
        size /= 1024.0
    return f"{size:.1f} TB"

# Clean folder titles and mapping configuration
FOLDER_CONFIG = {
    "1 year ": {
        "title": "Year 01 Memories",
        "subtitle": "Genesis, Early Lectures & New Beginnings",
        "description": "Stepping through college gates as unfamiliar faces, discovering mutual quirks, and carving out the very first circle of friends.",
        "quote": "Every brotherhood starts as a room full of strangers.",
        "parentFolder": None,
        "order": 1
    },
    "Pongal /1st year pongal ": {
        "title": "1st Year Pongal",
        "subtitle": "Traditional Attire & Festive Chaos",
        "description": "Vibrant veshtis, sweet pongal simmering over open flames, department camaraderie, and our first major college celebration together.",
        "quote": "Tradition wasn't just celebrated; it was lived together.",
        "parentFolder": "Pongal",
        "order": 2
    },
    "Symposium /1 yr ": {
        "title": "1st Year Symposium",
        "subtitle": "Freshman Debuts & Stage Lights",
        "description": "Taking the auditorium stage for the first time, participating in inter-department technical challenges, and earning our stripes.",
        "quote": "The first step onto the platform where our skills met our ambition.",
        "parentFolder": "Symposium",
        "order": 3
    },
    "Annual day": {
        "title": "Annual Day",
        "subtitle": "Campus Milestones & Formal Gatherings",
        "description": "Gathering for the grand annual campus celebration, faculty recognitions, performances, and group captures under auditorium spotlights.",
        "quote": "Moments of pride framed against the backdrop of our growing journey.",
        "parentFolder": None,
        "order": 4
    },
    "Food fest ": {
        "title": "Food Festival",
        "subtitle": "Flavors, Food Stalls & Laughter",
        "description": "Campus stalls overflowing with homemade delicacies, spicy challenges, canteen rivalries, and the sheer joy of breaking bread together.",
        "quote": "Good food brought us together; shared bites made us brothers.",
        "parentFolder": None,
        "order": 5
    },
    "Birthdays ": {
        "title": "Birthday Celebrations",
        "subtitle": "Midnight Surprises & Cake Rituals",
        "description": "Midnight hostel assaults, smashed cakes, heartfelt wishes, and celebrating every year of each other's life like clockwork.",
        "quote": "Another year older, none the wiser, but surrounded by the finest company.",
        "parentFolder": None,
        "order": 6
    },
    "Pongal /2nd,3rd year pongal": {
        "title": "2nd & 3rd Year Pongal",
        "subtitle": "Sophomore & Junior Festivities",
        "description": "The tradition continues with deeper bonds, bigger cheers, group portraits with faculty, and unforgettable campus unity.",
        "quote": "Years change, batches graduate, but our festival spirit stays unshakable.",
        "parentFolder": "Pongal",
        "order": 7
    },
    "Symposium /2 nd yr": {
        "title": "2nd Year Symposium",
        "subtitle": "Department Organization & Technical Fests",
        "description": "Stepping up from participants to event organizers—managing registrations, debugging project demos, and rallying our batch.",
        "quote": "From watching the stage to running the show.",
        "parentFolder": "Symposium",
        "order": 8
    },
    "Cooking dhamaka": {
        "title": "Cooking Dhamaka",
        "subtitle": "Hostel Feasts & Culinary Experiments",
        "description": "Improvised kitchen battles, secret spices, midnight biryani trials, and hostel culinary masterpieces cooked with passion.",
        "quote": "Chaos in the kitchen, perfection on the plate.",
        "parentFolder": None,
        "order": 9
    },
    "Industrial visit ": {
        "title": "Industrial Visit",
        "subtitle": "Bus Journeys, Site Tours & Midnight Singalongs",
        "description": "Venturing beyond textbooks—industrial plant walkthroughs by day, non-stop bus playlists, backseat dancing, and team discovery.",
        "quote": "The learning was valuable, but the bus ride was legendary.",
        "parentFolder": None,
        "order": 10
    },
    "Valparai ": {
        "title": "Valparai Expedition",
        "subtitle": "Mist, Hairpin Bends & Mountain Summits",
        "description": "Ascending through 40 hairpin bends into tea plantations, cool mountain winds, ridge panoramas, and standing shoulder to shoulder atop the summit.",
        "quote": "High in the mist, we touched horizons that will stay with us forever.",
        "parentFolder": None,
        "order": 11
    },
    "Varkla": {
        "title": "Varkala Getaway",
        "subtitle": "Cliffside Sunsets & Coastal Waters",
        "description": "Golden shores, crashing Arabian Sea waves, cliffside cafes, spontaneous beach football, and sunsets that paused time.",
        "quote": "Waves wash footprints away, but coastal memories remain etched in stone.",
        "parentFolder": None,
        "order": 12
    },
    "Hackathon ": {
        "title": "Hackathon Sprints",
        "subtitle": "Midnight Coding & Rapid Prototypes",
        "description": "Chugging energy drinks at 3 AM, whiteboard architectures, frantic git merges, pitching to judges, and triumphing over bugs together.",
        "quote": "36 hours of caffeine, code, and unbreakable teamwork.",
        "parentFolder": None,
        "order": 13
    },
    "Training ": {
        "title": "Technical Training",
        "subtitle": "Workshops, Certifications & Skill Building",
        "description": "Hands-on data analytics, technical bootcamps, and classroom sessions preparing us for industry frontlines.",
        "quote": "Forging skills today for the futures we are destined to build.",
        "parentFolder": None,
        "order": 14
    },
    "Symposium /3rd yr": {
        "title": "3rd Year Symposium",
        "subtitle": "Senior Leadership & Department Glory",
        "description": "Leading department delegations, guiding juniors, setting benchmarks, and winning accolades across collegiate competitions.",
        "quote": "Maturity in execution, pride in representation.",
        "parentFolder": "Symposium",
        "order": 15
    },
    "Outer events": {
        "title": "Outer Campus Events",
        "subtitle": "Intercollegiate Contests & Road Expeditions",
        "description": "Travelling to neighboring universities, competing fiercely, waving our department banner high, and collecting trophies.",
        "quote": "Entering rival arenas and leaving with their respect.",
        "parentFolder": None,
        "order": 16
    },
    "Symposium /4th yr": {
        "title": "4th Year Symposium",
        "subtitle": "Grand Finale & Final Year Showcase",
        "description": "Our final department fest as reigning seniors—coordinating every detail, mentoring freshmen, and soaking in our last departmental triumph.",
        "quote": "The curtain falls on student symposiums, but our legacy is set.",
        "parentFolder": "Symposium",
        "order": 17
    },
    " marriage ": {
        "title": "Weddings & Milestones",
        "subtitle": "Celebrating Brotherhood Beyond College",
        "description": "Suited and traditional, standing beside friends as they embark on marriage and new life chapters—brothers for life.",
        "quote": "We celebrated exams together; now we celebrate life's greatest milestones.",
        "parentFolder": None,
        "order": 18
    },
    "Random ": {
        "title": "Unscripted Candids",
        "subtitle": "Corridor Banter & Daily Moments",
        "description": "The spontaneous, unplanned snapshots between classes—canteen debriefs, rainy day campus strolls, inside jokes, and raw authenticity.",
        "quote": "The moments you didn't plan are often the ones you cherish the most.",
        "parentFolder": None,
        "order": 19
    }
}

def scan_all_folders():
    chapters = []
    global_photo_id = 1

    for root, dirs, files in os.walk(BASE_DIR):
        rel_folder = os.path.relpath(root, BASE_DIR)
        imgs = [f for f in sorted(files, key=natural_sort_key) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.heic', '.webp'))]
        if not imgs:
            continue

        cfg = FOLDER_CONFIG.get(rel_folder, {
            "title": rel_folder.replace('/', ' — ').strip(),
            "subtitle": f"Collection from {rel_folder}",
            "description": f"Curated moments preserved in {rel_folder}.",
            "quote": "Memories captured in time.",
            "parentFolder": None,
            "order": 99
        })

        slug = re.sub(r'[^a-z0-9]+', '-', rel_folder.lower()).strip('-')
        chapter_id = f"chapter-folder-{slug}"
        ch_num = f"{cfg['order']:02d}"

        photos = []
        for f in imgs:
            fp = os.path.join(root, f)
            sz = os.path.getsize(fp)
            w, h = get_image_size(fp)
            
            # Default fallback dimensions if not jpeg or HEIC
            if not w or not h:
                w, h = 1920, 1080

            aspect_ratio = round(w / h, 4) if h > 0 else 1.3333
            orientation = 'landscape' if aspect_ratio > 1.05 else 'portrait' if aspect_ratio < 0.95 else 'square'

            # Parse date from filename
            date_match = re.search(r'(202[3-7])([01][0-9])([0-3][0-9])', f)
            parsed_date = f"{date_match.group(1)}-{date_match.group(2)}-{date_match.group(3)}" if date_match else None

            # Web path
            rel_web = os.path.relpath(fp, os.path.join(PROJECT_ROOT, 'public')).replace('\\', '/')
            src_path = '/' + rel_web

            photo_id = f"fmem-{global_photo_id:03d}"
            global_photo_id += 1

            photos.append({
                "id": photo_id,
                "filename": f,
                "src": src_path,
                "thumbnail": src_path,
                "width": w,
                "height": h,
                "aspectRatio": aspect_ratio,
                "orientation": orientation,
                "fileSize": sz,
                "fileSizeFormatted": format_bytes(sz),
                "date": parsed_date,
                "folderPath": rel_folder,
                "chapterId": chapter_id
            })

        dates = sorted([p['date'] for p in photos if p['date']])
        date_range = f"{dates[0]} to {dates[-1]}" if dates else "2023 — 2027"

        # Select featured photo (prefer explicit 1.jpg if present, else landscape with highest file size)
        explicit_first = next((p for p in photos if p['filename'].lower() in ('1.jpg', '1.jpeg', '1.png')), None)
        featured = explicit_first or sorted(
            photos,
            key=lambda p: (p['orientation'] == 'landscape', p['fileSize']),
            reverse=True
        )[0]

        chapters.append({
            "id": chapter_id,
            "slug": slug,
            "number": ch_num,
            "order": cfg['order'],
            "folderPath": rel_folder,
            "folderName": os.path.basename(rel_folder.strip()),
            "parentFolder": cfg.get("parentFolder"),
            "title": cfg['title'],
            "subtitle": cfg['subtitle'],
            "description": cfg['description'],
            "quote": cfg['quote'],
            "dateRange": date_range,
            "photoCount": len(photos),
            "featuredPhotoId": featured['id'],
            "photos": photos
        })

    # Sort chapters by order
    chapters.sort(key=lambda c: c['order'])

    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(chapters, f, indent=2, ensure_ascii=False)

    print(f"Generated {len(chapters)} folder chapters with {global_photo_id - 1} photos in {OUTPUT_FILE}")

if __name__ == '__main__':
    scan_all_folders()

