---
title: "Taboola Pixel"
description: "결제에 실패해도 구매가 한 건 찍힌다. 타불라에 등록한 주소와 실제로 전송한 이벤트를 따로 확인해 보자."
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 14
diagram:
  src: /assets/images/trackers/taboola-pixel.svg
  alt: "타불라 기본 픽셀을 설치한 뒤 성공 전용 주소는 URL 규칙으로, 성공과 실패가 같은 주소라면 주문 확정 이벤트로 구분한다."
  notes:
    - label: 완료 주소가 따로 있다면
      text: 실패한 주문도 이 주소에 도착하는지 확인한다. 성공한 주문만 도착한다면 주소로 구분할 수 있다.
    - label: 주소가 그대로라면
      text: 결제가 끝나도 화면 내용만 바뀐다. 쇼핑몰에서 주문을 확정한 시점에 구매 이벤트를 보낸다.
---

Kapship에서 파란 줄노트 한 권을 주문했다. 카드 인증창까지 갔다가 비밀번호를 잘못 입력해서 결제에 실패했다. 근데 타불라에 등록한 구매 조건에는 걸린다. 어디가 잘못됐을까?

일단 결제한 다음 브라우저 주소창에 뭐가 남는지부터 보자.

| 결제 결과 | 쇼핑몰로 돌아온 주소 |
| --- | --- |
| 결제 성공 | `shop.example/order/complete` |
| 결제 실패 | `shop.example/order/failed` |
| 결제 취소 | `shop.example/order/cancel` |

타불라 광고 관리 화면인 Realize에서 구매 조건을 **주소에 `/order`가 포함될 때**로 잡아 뒀다고 하자. 세 주소에 전부 `/order`가 들어간다. 결제에 성공하는 경우만 테스트했다면 아마 그대로 넘어갔을 거다.

## 타불라에서 구매를 잡는 두 가지 방법

먼저 광고 계정에서 발급한 기본 픽셀을 설치한다. 결제창을 거쳐 다시 돌아오는 쇼핑몰 페이지에서도 기본 픽셀이 실행되는지 확인한다. 그다음 Realize의 `Tracking → Conversions`에서 전환 규칙을 만든다.

{% include tech-diagram.html diagram=page.diagram %}

**URL 방식**은 지정한 주소에 방문했을 때 전환으로 잡는다. 위 예시처럼 완료 주소가 고정이라면 `Equals`로 `shop.example/order/complete`와 일치하는 경우를 잡을 수 있다. 이 경우 구매 이벤트 코드를 따로 설치할 필요가 없다.

주문마다 주소 뒤에 `?order=DEMO-ORDER-42` 같은 값이 붙는다면 실제 주소로 다시 확인해 보자. `Contains`로 조건을 넓히다 보면 아까처럼 실패 페이지까지 포함될 수 있다. 또 주문 내역에서 완료 페이지를 다시 열 수 있다면 그때도 주소 조건은 성립한다.

**이벤트 방식**은 쇼핑몰에서 특정 행동이 일어났다고 알려 주는 방식이다. 가령 `/checkout` 한 화면에서 결제 성공, 실패, 취소를 다 보여 준다면 주소만 보고는 구분할 수 없다. 결제 금액이나 주문번호까지 같이 보내고 싶을 때도 이 방식을 쓸 수 있다.

## 주문번호와 금액을 같이 보내 보자

이번에는 이벤트 방식으로만 구매를 잡아 보자. Realize에서 전환 이름은 ‘노트 구매’, 이벤트 이름은 `make_purchase`로 등록하고 금액, 통화, 수량, 주문번호를 선택했다고 가정한다. 코드의 `name`에 들어가는 건 **이벤트 이름**이다.

아래 코드는 브라우저 콘솔에서 실행해도 타불라로 요청이 나가지 않는다. 기본 픽셀이 만드는 `window._tfa` 대신 빈 배열에 이벤트를 담아 내용부터 확인해 보자.

```javascript
const events = [];
const sentOrders = new Set();

function recordPurchase(order, accountId, queue) {
  if (order.status !== 'PAID' || !order.id) return;
  if (sentOrders.has(order.id)) return;

  queue.push({
    notify: 'event',
    name: 'make_purchase',
    id: accountId,
    orderid: order.id,
    revenue: order.paidAmount,
    currency: order.currency,
    quantity: order.quantity
  });
  sentOrders.add(order.id);
}

const notebook = {
  id: 'DEMO-ORDER-42', productId: 'NOTE-BLUE-01',
  paidAmount: 12000, currency: 'KRW', quantity: 1
};

recordPurchase({ ...notebook, status: 'FAILED' }, 0, events);
recordPurchase({ ...notebook, status: 'PAID' }, 0, events);
recordPurchase({ ...notebook, status: 'PAID' }, 0, events);
console.table(events);
```

실패 한 번, 성공 한 번, 같은 성공 응답 한 번을 넣었다. 표에는 한 줄만 남는다. `orderid`에는 상품 코드인 `NOTE-BLUE-01`이 아니라 주문번호 `DEMO-ORDER-42`가 들어간다. 같은 노트를 다음 날 또 사도 상품 코드는 같으니까. `revenue`에는 화면에 표시한 ‘12,000원’ 대신 숫자 `12000`을 담았다.

실제 연동할 때는 기본 픽셀이 준비된 상태에서 쇼핑몰 서버가 결제 성공을 확인한 직후에 함수를 호출한다. 예제의 `0` 자리에 발급받은 광고 계정 번호를, `events` 자리에 `window._tfa`를 넣는다. 이미 GTM에서 같은 주문을 보내고 있다면 이 코드를 중복으로 붙이지 않는다.

여기서 `Set`은 **지금 열려 있는 페이지**에서 같은 함수가 다시 호출되는 것만 막는다. 새로고침하면 사라진다. 그래서 주문 내역을 다시 조회할 때마다 `PAID`가 나오는 쇼핑몰이라면 조회 화면에 이 함수를 붙이면 곤란하다. 매체의 중복 처리에도 시간과 조건이 있으니 주문 확정과 주문 조회를 먼저 구분해 두자.

## 개발자 도구에서는 뭘 볼까?

크롬에서 `F12 → Network`를 열고 결제창을 거쳐도 기록이 남도록 `Preserve log`를 체크한다. 테스트할 때는 측정 동의 상태를 동일하게 맞춘다.

1. `tfa.js`로 검색해서 기본 픽셀 파일을 어느 계정에서 불러오는지 본다.
2. 필터를 `unip?`로 바꾸고 테스트 주문을 진행한다. 요청을 선택한 뒤 `Payload`의 쿼리 매개변수에서 `en`을 찾는다.
3. 위 예제라면 `en=make_purchase`인 요청만 센다. 타불라에서 자체적으로 보내는 다른 `unip?` 요청도 같이 보일 수 있다.

| 한 번씩 해 볼 일 | 추가로 나가야 할 구매 요청 |
| --- | ---: |
| 결제창을 닫거나 승인에 실패한다 | 0건 |
| 주문 42의 결제에 성공한다 | 1건 |
| 주문 42의 완료 화면을 새로고침한다 | 0건 |
| 같은 노트를 새 주문 43으로 다시 구매한다 | 1건 |

URL 방식을 선택했다면 `make_purchase`를 찾을 필요가 없다. 대신 처음 표에 있는 세 주소를 각각 열었을 때 어느 주소가 조건에 걸리는지, 그 페이지에서 기본 픽셀이 실행되는지 본다.

마지막으로 Realize에서 해당 규칙의 `Last received`와 `Events received`를 확인한다. 브라우저에서 보낸 시각을 적어 두면 대조하기 편하다. 여기까지 확인한 건 구매 신호가 들어왔다는 사실이다. 광고를 거치지 않고 직접 접속해서 만든 테스트 주문이 광고 성과에도 한 건 찍혀야 하는 건 아니다.

## 참고 문서

- [Taboola Pixel과 URL 기반 전환](https://developers.taboola.com/pixel/docs/pixel-overview)
- [Realize에서 전환 규칙 설정하기](https://developers.taboola.com/pixel/docs/defining-conversions)
- [주문별 전환 값 전송하기](https://developers.taboola.com/pixel/docs/track-dynamic-conversion-values)
- [타불라의 중복 전환 처리 기준](https://developers.taboola.com/pixel/docs/heuristic-deduplication)
- [크롬 개발자 도구에서 픽셀 확인하기](https://developers.taboola.com/pixel/docs/verification-network-traffic)
- [Realize에서 수신 상태 확인하기](https://developers.taboola.com/pixel/docs/verify-in-realize)
