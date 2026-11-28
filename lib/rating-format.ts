// 평점 표시 도우미. 평점이 0이면 아직 평점이 쌓이지 않은 신규점으로 보고 "신규점"으로 표시한다.
// 클라이언트 컴포넌트에서도 쓰기 때문에 평점 JSON을 불러오는 lib/ratings와 따로 둔다.
export const NEW_CAFE_LABEL = "신규점";

export function isNewCafeRating(rating: number) {
  return rating === 0;
}

// 평점 숫자를 표시용 문자열로 바꾼다. 0이면 "신규점".
export function formatRating(rating: number, digits = 2) {
  return isNewCafeRating(rating) ? NEW_CAFE_LABEL : rating.toFixed(digits);
}

// "네이버 4.30"처럼 플랫폼 이름을 붙인 표시. 0이면 "네이버 신규점".
export function formatRatingWithLabel(
  label: string,
  rating: number,
  digits = 2,
) {
  return `${label} ${formatRating(rating, digits)}`;
}
