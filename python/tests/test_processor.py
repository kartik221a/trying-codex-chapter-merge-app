import unittest

from processor import is_chapter_heading, normalize_chapter, parse_roman_number, is_subheading


class ProcessorTests(unittest.TestCase):
    def test_parse_roman_number(self):
        self.assertEqual(parse_roman_number('IV'), 4)
        self.assertEqual(parse_roman_number('XII'), 12)
        self.assertIsNone(parse_roman_number('ABC'))

    def test_normalize_chapter(self):
        self.assertEqual(normalize_chapter('Chapter IV'), 'Chapter 4')
        self.assertEqual(normalize_chapter('chapter one'), 'Chapter 1')
        self.assertEqual(normalize_chapter('CHAPTER 12'), 'Chapter 12')

    def test_chapter_detection(self):
        self.assertTrue(is_chapter_heading('Chapter 1'))
        self.assertTrue(is_chapter_heading('CHAPTER IX'))
        self.assertFalse(is_chapter_heading('Chapter summary and notes'))

    def test_subheading_detection(self):
        self.assertTrue(is_subheading('A New Direction', 'Body paragraph begins here.'))
        self.assertFalse(is_subheading('This is a long heading with many words that should fail', 'x'))
        self.assertFalse(is_subheading('Ends with period.', 'x'))


if __name__ == '__main__':
    unittest.main()
