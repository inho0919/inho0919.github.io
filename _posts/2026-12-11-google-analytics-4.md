---
title: "Google Analytics 4"
description: "노트 한 권에 12,000원, 배송비가 3,000원이다. GA4에 찍힌 구매 금액이 12,000원이면 3,000원은 어디로 갔을까?"
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 5
diagram:
  src: /assets/images/trackers/google-analytics-4.svg
  alt: "Kapship 결제액 15,000원 중 상품 금액 12,000원은 GA4의 value, 배송비 3,000원은 shipping으로 보낸다."
  notes:
    - label: 상품 금액
      text: "한 권에 12,000원이다. 두 권을 사면 value는 24,000원이 된다."
    - label: 배송비
      text: "이번 예제에서는 두 권을 한 번에 주문해도 배송비는 3,000원이다."
---

광고대행사에 들어갔을 때는 구글 애널리틱스의 이전 버전인 UA(Universal Analytics)를 썼다. 이후 GA4로 옮기면서 구매가 제대로 잡히는지 확인할 때는 `purchase`라는 이벤트를 봤다.

일단 Kapship에서 파란 줄노트 한 권을 주문해 보자. 결제까지 끝내고 GA4에서 주문 완료 페이지 주소를 찾았다. 주소도 맞고 조회수도 하나 올라갔다. 그럼 구매도 한 건 잡힌 걸까?

여기서 확인한 건 `page_view`, 그러니까 누군가 그 페이지를 열었다는 사실이다. **무엇을 몇 개 샀고 얼마를 냈는지**는 쇼핑몰에서 따로 알려 줘야 한다. GA4에서 이때 쓰는 이벤트 이름이 `purchase`다.

## 영수증부터 보자

앞에서 쭉 예로 든 노트 가격은 12,000원이다. 이번엔 배송비 3,000원을 붙여 보자. 할인은 없고 세금은 따로 계산하지 않는다고 하자. 카드 승인 금액은 15,000원이다.

{% include tech-diagram.html diagram=page.diagram %}

GA4에서는 `items`에 주문한 상품들을 담고, 각 상품의 단가와 수량을 곱해서 더한 값을 `value`에 넣는다. 배송비(`shipping`)와 별도로 계산한 세금(`tax`)은 그 합계에서 뺀다. 그래서 이 주문의 `value`가 12,000원이라면 금액은 제대로 들어간 셈이다.

근데 주문이 한 건일 때는 대충 맞아 보이는 코드도 노트를 두 권 사 보면 바로 티가 난다. 단가를 그대로 `value`에 넣었거나, 반대로 두 권 값을 단가에 넣은 경우다.

## 주문 한 건을 구매 이벤트로 바꾸기

아래는 쇼핑몰 서버가 결제를 확인한 뒤 내려줬다고 가정한 주문 데이터다. 주문번호와 배송비는 주문에 한 번, 단가와 수량은 상품마다 들어간다. 상품을 한 종류만 사도 `items`는 배열이다.

```javascript
const order = {
  number: 'DEMO-ORDER-42',
  shipping: 3000,
  lines: [
    { sku: 'NOTE-BLUE-01', name: '파란 줄노트', unitPrice: 12000, qty: 1 }
  ]
};

function toGa4Purchase(order) {
  const items = order.lines.map(line => ({
    item_id: line.sku,
    item_name: line.name,
    price: line.unitPrice,
    quantity: line.qty
  }));

  return {
    transaction_id: order.number,
    currency: 'KRW',
    value: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    shipping: order.shipping,
    items
  };
}

const purchase = toGa4Purchase(order);
console.log(purchase);
```

여기까지는 브라우저 콘솔에서 실행해도 외부로 전송되는 값이 없다. `qty`를 2로 바꿔서 다시 계산해 보자. `price`는 그대로 12000이고 `quantity`와 `value`만 각각 2와 24000으로 바뀌어야 한다. 화면에 보이는 ‘12,000원’을 잘라 쓰는 대신 주문 데이터에서 숫자를 가져오면 쉼표와 원 단위를 처리할 일도 없다.

테스트용 GA4 웹 데이터 스트림에 Google 태그를 연결해 뒀다면, 결제가 확정되는 시점에 다음 한 줄로 전송할 수 있다. 여기서는 이 태그에 GA4 테스트 속성 한 곳만 연결했다고 가정한다.

```javascript
gtag('event', 'purchase', purchase);
```

구글 태그 매니저(GTM)에서 이미 같은 주문의 구매를 보내고 있다면 이 줄을 추가할 필요가 없다. 특히 주문 완료 화면을 다시 열 때마다 호출하는 코드가 있는지 살펴보자. GA4 웹 스트림은 같은 거래 ID로 들어온 구매의 중복을 걸러내는데, 새로고침 때마다 주문번호를 새로 만들면 같은 주문인지 알 길이 없다. 반대로 모든 주문에 예제 번호를 그대로 쓰면 서로 다른 구매가 한 건으로 묶일 수 있다.

## DebugView에서 방금 산 노트 찾기

1. [Tag Assistant](https://tagassistant.google.com/)에 테스트 사이트를 연결한다. 연결한 Google 태그의 측정 ID와 확인할 GA4 웹 스트림의 측정 ID를 맞춰 본다.
2. GA4의 **관리 → 데이터 표시 → DebugView**에서 방금 연결한 기기를 고른다. 측정 동의 상태가 테스트 중 바뀌지 않게 한다.
3. 노트를 주문하고 시간순으로 올라오는 이벤트 중 `purchase`를 연다. 주문번호와 금액을 확인하고, 상품별 값은 Tag Assistant에서 전송한 이벤트의 `items`와도 대조한다.

테스트 주문을 하나 더 만든다면 아예 수량을 다르게 사 보는 게 좋다. 아래는 이 예제에서 기대하는 값이다.

| 주문번호 | 수량 | 카드 승인액 | `value` | `shipping` |
| --- | ---: | ---: | ---: | ---: |
| DEMO-ORDER-42 | 1 | 15,000원 | 12000 | 3000 |
| DEMO-ORDER-43 | 2 | 27,000원 | 24000 | 3000 |

두 건 모두 3,000원씩 차이 난다면 배송비부터 보면 된다. 첫 주문은 맞는데 두 번째도 `value`가 12000이면 단가만 넘기고 있는지 살펴보자. 금액은 맞는데 노트가 한 권으로 보인다면 `items` 안의 `quantity`를 볼 차례다.

처음 질문으로 돌아가면 카드 승인액 합계는 42,000원, 두 구매의 `value` 합계는 36,000원이다. 차액 6,000원이 두 건의 배송비와 딱 맞는다. 합계만 받아 보면 꽤 헷갈리는 문제인데 영수증 두 장을 펼쳐 놓으면 금방 보인다.

## 참고 문서

- [Google 애널리틱스 개발 문서 · 전자상거래 측정](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce?hl=ko)
- [GA4 권장 이벤트 · purchase 매개변수](https://developers.google.com/analytics/devguides/collection/ga4/reference/events#purchase)
- [DebugView에서 이벤트 모니터링하기](https://support.google.com/analytics/answer/7201382?hl=ko)
- [거래 ID로 중복 주요 이벤트 최소화](https://support.google.com/analytics/answer/12313109?hl=ko-KO)
