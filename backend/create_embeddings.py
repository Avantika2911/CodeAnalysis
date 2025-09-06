import os
import glob
import json
from sentence_transformers import SentenceTransformer
import numpy as np
import faiss
import argparse

def read_code_files(project_path, exts=['.py', '.js', '.ts', '.java', '.cpp', '.c', '.go']):
    code_files = []
    for ext in exts:
        code_files.extend(glob.glob(os.path.join(project_path, '**', f'*{ext}'), recursive=True))
    return code_files

def chunk_code(text, chunk_size=500, overlap=50):
    tokens = text.split()
    chunks = []
    i = 0
    while i < len(tokens):
        chunk = tokens[i:i+chunk_size]
        chunks.append(' '.join(chunk))
        i += chunk_size - overlap
    return chunks

def create_embeddings_for_projects(projects, model_path, chunk_size=500, overlap=50, vector_db_path='vector_db.index'):
    model = SentenceTransformer(model_path)
    all_chunks = []
    chunk_metadata = []

    for project in projects:
        project_path = project['path']  # Absolute path to the project folder
        code_files = read_code_files(project_path)
        for file_path in code_files:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                code = f.read()
            chunks = chunk_code(code, chunk_size, overlap)
            for idx, chunk in enumerate(chunks):
                all_chunks.append(chunk)
                chunk_metadata.append({
                    'project': project['name'],
                    'file': file_path,
                    'chunk_idx': idx
                })

    print(f"Total chunks: {len(all_chunks)}")
    embeddings = model.encode(all_chunks, show_progress_bar=True)

    # Store in FAISS vector DB
    dim = embeddings.shape[1]
    index = faiss.IndexFlatL2(dim)
    index.add(np.array(embeddings).astype('float32'))
    faiss.write_index(index, vector_db_path)

    # Save metadata
    with open(vector_db_path + '.meta.json', 'w', encoding='utf-8') as f:
        json.dump(chunk_metadata, f, indent=2)

    print(f"Embeddings stored in {vector_db_path} and metadata in {vector_db_path}.meta.json")

# Example usage:
if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('--projects', type=str, required=True)
    parser.add_argument('--model_path', type=str, required=True)
    parser.add_argument('--chunk_size', type=int, default=500)
    parser.add_argument('--overlap', type=int, default=50)
    args = parser.parse_args()

    with open(args.projects, 'r', encoding='utf-8') as f:
        projects = json.load(f)
    create_embeddings_for_projects(
        projects, args.model_path, args.chunk_size, args.overlap
    )