// The number of pages are displayed next to the current page (left and right)
const SIBLING_COUNT = 1;
// The size of group (pages between dots)
const GROUP_SIZE = SIBLING_COUNT * 2 + 1;

interface Params {
  currentPage: number;
  total: number;
}

/**
 * Builds an array of integers from `start` to `end` (inclusive).
 *
 * @param start - First number in the range
 * @param end - Last number in the range
 * @returns Array of integers
 *
 * @example
 * getNumbersArr(3, 5) // [3, 4, 5]
 */
const getNumbersArr = (start: number, end: number) => {
  const length = end - start + 1;
  return Array.from({ length }, (_, idx) => start + idx);
};

export const getPagination = ({ currentPage, total }: Params) => {
  // max start position (2 or 39)
  const maxStart = Math.max(2, total - GROUP_SIZE);
  const start = Math.min(Math.max(2, currentPage - SIBLING_COUNT), maxStart);
  const end = Math.min(total - 1, start + GROUP_SIZE - 1);

  return {
    pagesArr: getNumbersArr(start, end),
    isLeftDotsDisplayed: start > 2,
    isRightDotsDisplayed: end < total - 1,
  };
};
