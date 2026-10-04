class GenericAdapter {
  extract(retrievedFiles, technologies) {
    // A fallback adapter that searches for typical patterns across files
    // It's low confidence and only creates partial entities if not already covered
    return [];
  }
}

module.exports = { GenericAdapter };
