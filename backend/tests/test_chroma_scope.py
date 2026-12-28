import unittest
from unittest.mock import Mock, patch

from backend.app.chroma import query_chunks


class ChromaProjectScopeTests(unittest.TestCase):
    def test_unscoped_queries_do_not_read_shared_project_data(self):
        with patch("backend.app.chroma.get_collection") as get_collection:
            self.assertEqual(query_chunks("find the parser"), [])
        get_collection.assert_not_called()

    def test_queries_are_filtered_to_the_requested_project(self):
        collection = Mock()
        collection.count.return_value = 3
        collection.query.return_value = {
            "ids": [["chunk-a"]],
            "documents": [["def parse(): pass"]],
            "metadatas": [[{"file_path": "parser.py", "project_id": "project-a"}]],
            "distances": [[0.1]],
        }
        with patch("backend.app.chroma.get_collection", return_value=collection):
            chunks = query_chunks("parse", project_id="project-a")

        self.assertEqual(chunks[0]["metadata"]["project_id"], "project-a")
        self.assertEqual(collection.query.call_args.kwargs["where"], {"project_id": "project-a"})


if __name__ == "__main__":
    unittest.main()
