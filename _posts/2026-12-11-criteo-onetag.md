---
title: "Criteo OneTag"
description: "12,000원이 정확히 찍혔는데 상품이 다르다. 크리테오에 보낸 상품 피드와 구매 이벤트를 한 줄씩 맞춰 보자."
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 13
diagram:
  src: /assets/images/trackers/criteo-onetag.svg
  alt: "주문 내역의 DEMO-ORDER-42는 판매 이벤트의 id로, 피드의 NOTE-BLUE-01은 첫 상품의 item[0].id로 연결된다."
  notes:
    - label: 바깥쪽 id
      text: 주문 내역에서 찾는다. 한 번에 상품 세 종류를 결제해도 주문번호는 하나다.
    - label: item 안의 id
      text: 크리테오에 공급한 상품 피드에서 찾는다. 파란색과 검은색을 구분해 보냈다면 색상까지 맞춰 본다.
---

Kapship에서 파란 줄노트 한 권을 샀다. 쇼핑몰에 찍힌 결제 금액은 12,000원이고 크리테오에 전달한 금액도 12,000원이다. 여기까지 보면 잘 설치한 것 같다.

근데 구매 이벤트를 열어 보니 상품 코드가 `NOTE-BLACK-01`이다. 같은 가격의 검은 줄노트가 팔린 걸로 보냈다. 주문 건수와 매출만 대조해서는 이걸 찾아내기 어렵다.

## 상품 피드를 먼저 열어 보는 이유

**상품 피드**는 쇼핑몰이 광고 매체에 공급하는 상품 목록이다. 상품명이나 가격, 상세 페이지 주소 같은 정보가 들어간다. Kapship에서 크리테오에 공급하는 피드 중 두 줄만 가져왔다고 하자.

| id | title | price |
|---|---|---:|
| `NOTE-BLUE-01` | 파란 줄노트 | 12000 |
| `NOTE-BLACK-01` | 검은 줄노트 | 12000 |

쇼핑몰 안에서는 두 노트가 같은 상품번호 `501`을 쓰고 색상 옵션으로 구분될 수 있다. 그런데 위 피드에는 `501`이 없다. 크리테오가 이벤트에서 `501`을 받으면 어느 행을 찾아야 할까?

Criteo OneTag는 사이트의 방문이나 상품 조회, 장바구니, 구매 같은 행동을 크리테오에 전달한다. 상품을 구분할 때는 **해당 매체에 실제로 공급한 ID**가 기준이 된다. 다른 매체용 피드나 쇼핑몰 관리자 화면만 보고 결정하면 여기서 어긋날 수 있다.

## 같은 id가 두 번 나온다

사이트에 OneTag를 직접 설치할 때는 크리테오에서 발급받은 공통 로더를 먼저 설치하고, 페이지별로 보낼 이벤트를 정한다. 상품 상세에서 상품을 봤을 때는 `viewItem`, 주문이 결제됐을 때는 `trackTransaction`을 확인한다. 이미 호스팅사 연동이나 GTM으로 설치한 경우 같은 판매 이벤트가 두 군데에서 실행되지 않는지도 본다.

아래는 주문 완료 시점의 판매 이벤트만 떼어 낸 예시다. 계정 설정과 로더는 생략했다.

```json
{
  "event": "trackTransaction",
  "id": "DEMO-ORDER-42",
  "item": [
    { "id": "NOTE-BLUE-01", "price": 12000, "quantity": 1 }
  ]
}
```

{% include tech-diagram.html diagram=page.diagram %}

주문번호는 주문서에서 가져오면 된다. 근데 상품 ID는 언제 가져온 값을 써야 할까? 상품 상세에 처음 들어갔을 때 검은색이 기본으로 선택돼 있었고, 손님이 파란색으로 바꿔서 결제했다면 **결제가 확정된 주문의 옵션**을 봐야 한다. 화면이 처음 열렸을 때 저장해 둔 상품 코드를 그대로 쓰면 글 첫머리의 상황이 생긴다.

## 피드에 있는 상품인데 왜 틀렸을까

다음 코드는 브라우저 콘솔에서 그대로 실행할 수 있다. 크리테오로 전송하는 부분은 없고, 방금 본 피드와 주문 한 건을 기준으로 구매 이벤트를 검사한다.

```js
const feedIds = new Set(['NOTE-BLUE-01', 'NOTE-BLACK-01']);
const order = {
  id: 'DEMO-ORDER-42', sku: 'NOTE-BLUE-01',
  unitPrice: 12000, quantity: 1
};

function checkItem(item, order) {
  return {
    '피드에 존재': feedIds.has(item.id),
    '주문한 상품': item.id === order.sku,
    '수량 일치': item.quantity === order.quantity,
    '금액 일치': item.price * item.quantity ===
      order.unitPrice * order.quantity
  };
}

console.table(['NOTE-BLUE-01', 'NOTE-BLACK-01', '501'].map(id => {
  const item = { id, price: 12000, quantity: 1 };
  return { id, ...checkItem(item, order) };
}));
```

| 이벤트에 넣은 ID | 피드에 존재 | 주문한 상품 | 수량 일치 | 금액 일치 |
|---|---|---|---|---|
| `NOTE-BLUE-01` | O | O | O | O |
| `NOTE-BLACK-01` | O | X | O | O |
| `501` | X | X | O | O |

두 번째 줄이 제일 찾기 까다롭다. 검은 줄노트도 판매 중이라 피드에서 ID가 정상적으로 조회되기 때문이다. 그래서 상품이 피드에서 검색되는지 확인한 다음, 주문서에 적힌 옵션과도 한 번 더 비교한다.

## 한 권만 주문하면 못 찾는 오류

별도 테스트로 같은 노트를 두 권 주문해 보자. 할인과 배송비가 없다고 하면 결제 금액은 24,000원이다.

| `price` | `quantity` | 단가 × 수량 |
|---:|---:|---:|
| 12000 | 2 | 24,000원 |
| 24000 | 2 | 48,000원 |

여기서 `price`는 **상품 한 개의 가격**이다. 쇼핑몰에서 이미 수량을 곱해 둔 합계를 가져오면 두 번째 줄처럼 수량이 한 번 더 곱해진다. 한 권만 샀을 땐 단가와 합계가 똑같아서 어느 쪽을 넣어도 12,000원이 나온다.

테스트를 마치면 주문 완료 화면을 새로고침하면서 같은 주문이 다시 전송되는지 본다. 이후에는 크리테오의 거래 리포트와 쇼핑몰 주문 내역을 같은 기간으로 맞춰 건수와 금액을 대조한다. 금액 차이가 여러 권 주문한 건에서만 난다면 이제 어디부터 볼지 감이 올 거다.

## 참고 문서

- [Criteo OneTag 소개](https://help.criteo.com/kb/guide/en/introduction-to-the-criteo-onetag-8fjCDwCENw/Steps/775595)
- [상품 카탈로그와 이벤트의 상품 ID 일치율](https://help.criteo.com/kb/guide/ko/-y2rOHKuf6G/Steps/775615)
- [판매 이벤트의 상품 ID, 단가, 수량 예제](https://help.criteo.com/kb/guide/ko/criteo-onetag-qRtjqWgKzF/Steps/775618)
- [거래 리포트로 판매 태그 검증하기](https://help.criteo.com/kb/guide/en/validating-criteo-onetag-for-transactions-KQ5L4jN9Py/Steps/775623)
