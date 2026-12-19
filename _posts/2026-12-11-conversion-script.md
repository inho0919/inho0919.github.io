---
title: "전환 스크립트"
description: "결제 완료 화면을 새로고침했다. 페이지는 두 번 봤는데 주문은 몇 건으로 잡혀야 할까?"
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 3
diagram:
  src: /assets/images/trackers/conversion-script.svg
  alt: "결제 시도 뒤 승인 전 취소나 실패는 구매 0건이다. 결제 성공이 확인되면 주문번호와 금액을 전송한다."
  notes:
    - label: "인증창을 닫았다면"
      text: "결제 버튼은 눌렀지만 결제된 주문이 없다. 여기서 구매를 보내면 한 건이 더 잡힌다."
    - label: "결제에 성공했다면"
      text: "쇼핑몰이 확정한 주문번호와 금액을 사용한다. 같은 주문을 다시 열어도 번호는 그대로다."
---

파란 줄노트를 장바구니에 담고 결제하기를 눌렀다. 카드 인증창이 떴는데 지갑을 회사에 놓고 온 게 생각났다. 창을 닫았다가 집에 있던 다른 카드로 다시 결제했다.

결제 버튼은 두 번 눌렀다. 노트는 한 권 샀다. 버튼을 누를 때마다 구매 스크립트를 실행했다면 노트 한 권을 팔고 매출은 24,000원으로 찍힐 수도 있다.

## 전환은 언제 일어날까

광고에서 **전환**은 광고의 성과로 보기로 한 행동을 말한다. 그 행동이 일어났을 때 매체에 관련 데이터를 보내는 코드가 **전환 스크립트**다. 쇼핑몰이라면 구매를 먼저 떠올리겠지만, 회원가입이나 상담 신청도 전환이 될 수 있다.

그래서 “신청 버튼에 스크립트 하나만 달아 주세요”라는 요청을 받으면 어떤 숫자가 필요한지 한 번 더 물어볼 만하다.

| 궁금한 숫자 | 어느 시점에 기록할까 |
| --- | --- |
| 상담 신청 버튼을 누른 횟수 | 버튼을 눌렀을 때 |
| 실제로 접수된 상담 건수 | 서버가 접수를 마치고 접수번호를 돌려줬을 때 |
| 결제된 주문 건수 | 쇼핑몰이 결제 성공을 확인했을 때 |

전화번호를 빼먹어 입력 오류가 난 사람도 신청 버튼은 눌렀다. 버튼 클릭 수를 알고 싶었다면 이 사람도 세는 게 맞다. 상담팀에서 오늘 처리할 신청 수가 궁금했다면 얘기가 달라진다.

{% include tech-diagram.html diagram=page.diagram %}

## 한 건을 어떻게 구분하나

Kapship의 주문 내역을 보자. 이 예제에서는 배송비와 쿠폰이 없다.

| 주문번호 | 상품 코드 | 상품명 | 단가 | 수량 |
| --- | --- | --- | ---: | ---: |
| `DEMO-ORDER-42` | `NOTE-BLUE-01` | 파란 줄노트 | 12,000원 | 1 |

주문번호와 상품 코드는 쓰임새가 다르다. 내가 오늘 노트를 사고 내일 같은 노트를 하나 더 사면 상품 코드는 똑같고 주문번호는 달라진다. 상품 코드를 주문번호 자리에 넣으면 같은 노트를 산 서로 다른 주문들을 구분할 수 없게 된다.

반대로 완료 페이지에 들어올 때마다 현재 시각으로 새 주문번호를 만들면 한 주문을 여러 건으로 보게 된다. 주문번호는 **같은 주문이면 그대로, 새 주문이면 다르게** 유지한다.

## 새로고침을 한 번 해 보자

아래는 테스트 사이트에서 결제 결과를 순서대로 받아 봤다고 가정한 예제다. 이 쇼핑몰에서는 서버가 결제 성공을 처음 확정한 응답에만 `firstConfirmation`을 참으로 내려준다고 정했다. 실제 매체로 데이터를 보내지는 않는다.

```javascript
const attempts = [
  { status: 'cancelled' },
  { status: 'paid', id: 'DEMO-ORDER-42', amount: 12000, firstConfirmation: true },
  { status: 'paid', id: 'DEMO-ORDER-42', amount: 12000, firstConfirmation: false },
  { status: 'paid', id: 'DEMO-ORDER-43', amount: 12000, firstConfirmation: true }
];

const purchases = attempts
  .filter(order => order.status === 'paid' && order.firstConfirmation === true)
  .map(order => ({
    transaction_id: order.id,
    value: order.amount,
    currency: 'KRW'
  }));

console.table(purchases);
```

실행하면 `DEMO-ORDER-42`와 `DEMO-ORDER-43` 두 줄이 남는다. 이번에는 조건에서 `&& order.firstConfirmation === true`을 지우고 다시 실행해 보자. 결제 상태는 계속 `paid`이기 때문에 완료 페이지를 다시 본 세 번째 줄까지 통과한다.

<a href="{{ '/assets/trackers/order-lab.html' | relative_url }}" target="_blank" rel="noopener">결제 취소, 결제 성공, 새로고침을 직접 눌러 보기 (새 창)</a>

실제 운영에서는 첫 응답이 브라우저에 도착하기 전에 창을 닫을 수도 있다. 위 예제는 실행 조건을 비교하는 용도다. 서버에 결제 기록이 남은 것과 매체가 이벤트를 받은 것은 따로 확인해야 한다. 매체에서 재전송을 지원하면 그 규격에 맞게 같은 주문의 식별자를 유지한다.

## 매체에서 중복을 걸러 주면 괜찮을까

Google Ads는 같은 전환 액션에 동일한 거래 ID가 두 번 들어오면 두 번째 전환을 중복으로 처리한다. 그렇다고 브라우저가 요청을 두 번 보냈다는 사실까지 없어지진 않는다. 반대로 모든 주문에 같은 ID를 넣으면 다른 사람의 정상 주문까지 빠질 수 있다.

그래서 테스트할 때는 취소, 첫 결제, 새로고침까지 보고 **같은 상품을 한 번 더 주문**해 본다. 첫 주문을 다시 봐도 구매가 늘지 않고, 새 주문을 넣었을 때는 꼭 한 건 늘어야 한다.

지금까지 말한 취소는 카드 승인 전에 창을 닫은 경우다. 오늘 결제가 끝난 주문을 내일 환불했다면 이미 기록된 구매를 어떻게 조정할지 매체별로 따로 확인해야 한다.

## 참고 문서

- [Google Ads에서 거래 ID로 중복 전환 최소화하기](https://support.google.com/google-ads/answer/6386790?hl=ko)
- [GA4에서 거래 ID로 중복 구매 최소화하기](https://support.google.com/analytics/answer/12313109?hl=ko)
- [GA4 구매와 환불 이벤트 예시](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce?hl=ko)
