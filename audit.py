import os
import re
import json

TARGET_DIR = "/Users/vineetchandel/Developer/CodeSarthi-main"
EXCLUDE_DIRS = {".git", "node_modules", ".next", "dist", "build", "coverage", "cache"}

# Regex for finding occurrences (case-insensitive)
pattern = re.compile(r"code[-_.\/\s]?sarthi", re.IGNORECASE)

results = {
    "files_analyzed": 0,
    "files_modified": [],
    "occurrences": 0,
    "renames": []
}

def analyze_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception:
        return

    results["files_analyzed"] += 1
    matches = pattern.findall(content)
    if matches:
        results["files_modified"].append(filepath)
        results["occurrences"] += len(matches)

def walk_dir(directory):
    for root, dirs, files in os.walk(directory):
        # Mutate dirs in-place to skip excluded directories
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        
        for name in dirs:
            if pattern.search(name):
                results["renames"].append(os.path.join(root, name))
                
        for name in files:
            if pattern.search(name):
                results["renames"].append(os.path.join(root, name))
            
            filepath = os.path.join(root, name)
            analyze_file(filepath)

if __name__ == "__main__":
    walk_dir(TARGET_DIR)
    
    with open(os.path.join(TARGET_DIR, "audit_report.json"), "w") as f:
        json.dump(results, f, indent=2)
    
    print(f"Audit complete. Found {results['occurrences']} occurrences across {len(results['files_modified'])} files.")
    print(f"Found {len(results['renames'])} files/directories to rename.")
