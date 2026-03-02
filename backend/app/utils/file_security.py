import os
import re
import uuid

def secure_filename(filename: str) -> str:
    """
    Sanitize a filename to prevent path traversal attacks.
    Removes any path components and dangerous characters.
    """
    # Get just the filename, not any path components
    filename = os.path.basename(filename)
    
    # Remove any null bytes
    filename = filename.replace('\x00', '')
    
    # Replace path separators
    filename = filename.replace('/', '_').replace('\\', '_')
    
    # Remove any characters that aren't alphanumeric, dots, dashes, or underscores
    filename = re.sub(r'[^\w\.\-]', '_', filename)
    
    # Prevent hidden files
    filename = filename.lstrip('.')
    
    # Limit length
    if len(filename) > 200:
        name, ext = os.path.splitext(filename)
        filename = name[:200-len(ext)] + ext
    
    # If filename is empty or just an extension, generate a random name
    if not filename or filename.startswith('.'):
        filename = str(uuid.uuid4())
    
    return filename

def generate_unique_filename(original_filename: str) -> str:
    """
    Generate a unique filename using UUID while preserving the original extension.
    This is the safest approach for file uploads.
    """
    ext = os.path.splitext(original_filename)[1].lower() if '.' in original_filename else ''
    
    # Whitelist allowed extensions
    allowed_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'}
    if ext not in allowed_extensions:
        ext = '.jpg'  # Default to jpg for unknown extensions
    
    return f"{uuid.uuid4()}{ext}"
