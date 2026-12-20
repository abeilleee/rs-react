import { getPagination } from './getPagination';

describe('getPagination', () => {
  describe('total = 1', () => {
    it('returns an empty pagesArr for currentPage=1', () => {
      const result = getPagination({ currentPage: 1, total: 1 });
      expect(result).toEqual({
        pagesArr: [],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: false,
      });
    });
  });

  describe('total = 2', () => {
    it('returns an empty pagesArr for currentPage=1', () => {
      const result = getPagination({ currentPage: 1, total: 2 });
      expect(result).toEqual({
        pagesArr: [],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: false,
      });
    });

    it('returns an empty pagesArr for currentPage=2', () => {
      const result = getPagination({ currentPage: 2, total: 2 });
      expect(result).toEqual({
        pagesArr: [],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: false,
      });
    });
  });

  describe('total = 3', () => {
    it('returns [2] for currentPage=1', () => {
      const result = getPagination({ currentPage: 1, total: 3 });
      expect(result).toEqual({
        pagesArr: [2],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: false,
      });
    });

    it('returns [2] for currentPage=2', () => {
      const result = getPagination({ currentPage: 2, total: 3 });
      expect(result).toEqual({
        pagesArr: [2],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: false,
      });
    });

    it('returns [2] for currentPage=3', () => {
      const result = getPagination({ currentPage: 3, total: 3 });
      expect(result).toEqual({
        pagesArr: [2],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: false,
      });
    });
  });

  describe('total = 5', () => {
    it('returns [2, 3, 4] for currentPage=1', () => {
      const result = getPagination({ currentPage: 1, total: 5 });
      expect(result).toEqual({
        pagesArr: [2, 3, 4],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: false,
      });
    });

    it('returns [2, 3, 4] for currentPage=3', () => {
      const result = getPagination({ currentPage: 3, total: 5 });
      expect(result).toEqual({
        pagesArr: [2, 3, 4],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: false,
      });
    });
  });

  describe('total = 10', () => {
    it('returns [2, 3, 4] for currentPage=1', () => {
      const result = getPagination({ currentPage: 1, total: 10 });
      expect(result).toEqual({
        pagesArr: [2, 3, 4],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: true,
      });
    });

    it('returns [2, 3, 4] for currentPage=2', () => {
      const result = getPagination({ currentPage: 2, total: 10 });
      expect(result).toEqual({
        pagesArr: [2, 3, 4],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: true,
      });
    });

    it('returns [3, 4, 5] for currentPage=4', () => {
      const result = getPagination({ currentPage: 4, total: 10 });
      expect(result).toEqual({
        pagesArr: [3, 4, 5],
        isLeftDotsDisplayed: true,
        isRightDotsDisplayed: true,
      });
    });

    it('returns [6, 7, 8] for currentPage=7', () => {
      const result = getPagination({ currentPage: 7, total: 10 });
      expect(result).toEqual({
        pagesArr: [6, 7, 8],
        isLeftDotsDisplayed: true,
        isRightDotsDisplayed: true,
      });
    });

    it('returns [7, 8, 9] for currentPage=10', () => {
      const result = getPagination({ currentPage: 10, total: 10 });
      expect(result).toEqual({
        pagesArr: [7, 8, 9],
        isLeftDotsDisplayed: true,
        isRightDotsDisplayed: false,
      });
    });
  });

  describe('total = 42 (real API)', () => {
    it('shows no dots near the start', () => {
      const result = getPagination({ currentPage: 1, total: 42 });
      expect(result).toEqual({
        pagesArr: [2, 3, 4],
        isLeftDotsDisplayed: false,
        isRightDotsDisplayed: true,
      });
    });

    it('shows both dots in the middle', () => {
      const result = getPagination({ currentPage: 20, total: 42 });
      expect(result).toEqual({
        pagesArr: [19, 20, 21],
        isLeftDotsDisplayed: true,
        isRightDotsDisplayed: true,
      });
    });

    it('shows no dots near the end', () => {
      const result = getPagination({ currentPage: 42, total: 42 });
      expect(result).toEqual({
        pagesArr: [39, 40, 41],
        isLeftDotsDisplayed: true,
        isRightDotsDisplayed: false,
      });
    });
  });
});
