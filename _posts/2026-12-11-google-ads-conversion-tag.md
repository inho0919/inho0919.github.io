---
title: "Google Ads 전환 태그"
description: "노트 한 권을 결제하고 영수증을 두 번 열었다. 같은 노트를 한 권 더 주문했다. Google Ads에는 구매를 몇 번 보내야 할까?"
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 6
diagram:
  src: /assets/images/trackers/google-ads-conversion-tag.svg
  alt: "첫 주문 DEMO-ORDER-42에서 1회 전송하고 같은 주문을 다시 조회하면 추가 전송은 0회다. 새 주문 DEMO-ORDER-43에서 다시 1회 전송한다."
  notes:
    - label: 같은 주문
      text: "영수증을 다시 열어도 결제는 한 번이다. 이때 구매 태그를 추가로 실행하지 않는다."
    - label: 새 주문
      text: "같은 사람이 같은 노트를 같은 가격에 사도 새로 결제했다면 주문번호가 바뀐다."
---

Kapship에서 파란 줄노트를 한 권 샀다. 영수증을 확인하다가 새로고침을 한 번 했다. 근데 생각해 보니 한 권이 더 필요해서 똑같은 노트를 다시 주문했다.

주문 완료 화면은 총 세 번 열렸고 실제로 결제한 건 두 번이다. 두 주문 모두 상품 금액은 12,000원이다. 결제 금액만 봐서는 두 번째 주문과 첫 번째 영수증을 다시 연 걸 구분할 수가 없다.

그래서 Google Ads 구매 전환 태그를 점검할 때는 **같은 주문을 다시 열어 보고, 같은 상품으로 새 주문도 만들어 본다.**

## 구매 태그를 받아 왔는데 회원가입이 잡힌다면

Google Ads에서 구매, 회원가입, 상담 신청 같은 행동을 각각 전환으로 등록할 수 있다. 이렇게 등록한 측정 항목을 **전환 액션**이라고 한다.

Google Ads에서 구매 전환 액션을 열고 직접 설치용 이벤트 코드에 적힌 `send_to`를 찾아보자. 아래 두 줄은 형식을 보여 주기 위해 만든 가상 값이다.

| 전환 액션 | `send_to` |
| --- | --- |
| 구매 | `AW-DEMO_ID/DEMO_PURCHASE` |
| 회원가입 | `AW-DEMO_ID/DEMO_SIGNUP` |

슬래시 앞은 전환 ID, 뒤는 전환 라벨이다. 같은 계정에서 발급한 두 코드의 앞부분이 같을 수 있다. 구매 페이지에서 `AW-`로 시작하는 ID만 보고 넘어가면 뒤에 회원가입 라벨이 들어간 걸 놓치기 쉽다.

지난 글에서는 GA4에 `purchase`를 보냈다. 이번에 다루는 방식은 Google Ads 웹사이트 전환 태그를 직접 설치하고 `conversion` 이벤트의 `send_to`로 구매 액션을 지정하는 방식이다. GA4 구매를 Google Ads에 가져와 쓰는 곳이라면 두 경로 중 어떤 액션을 실적으로 집계할지 먼저 확인하자.

## 결제 확정 시점에 넘길 값

Kapship에서는 배송비를 제외한 상품 합계를 구매 가치로 정했다. 주문 금액에 따라 전환 가치도 바뀌어야 하니 Google Ads의 구매 전환 액션에서 거래별로 다른 가치를 사용하도록 설정한다.

이 예제는 결제가 새로 확정됐을 때만 쇼핑몰 서버가 `justPaid`에 불리언 값 `true`를 내려준다고 가정한다. 이건 예제 쇼핑몰에서 정한 값이다. 기존 영수증을 조회할 때는 이미 결제한 주문이어도 `false`다. 자바스크립트에서는 문자열 `"false"`도 조건문을 통과할 수 있어서 값과 타입을 같이 확인한다.

```javascript
function reportAdsPurchase(order, destination, send) {
  if (order?.justPaid !== true) return;
  if (typeof order.number !== 'string' || !order.number.trim() ||
      !Number.isFinite(order.goodsTotal) || order.goodsTotal < 0) {
    console.warn('구매 태그 생략. 주문번호와 상품 합계를 확인해 주세요.');
    return;
  }
  if (!destination || typeof send !== 'function') {
    console.warn('구매 태그 생략. 전환 대상과 Google 태그를 확인해 주세요.');
    return;
  }

  send('event', 'conversion', {
    send_to: destination,
    transaction_id: order.number.trim(),
    value: order.goodsTotal,
    currency: 'KRW'
  });
}
```

바로 전송하기 전에 콘솔에서 먼저 돌려 보자. 아래의 `send` 역할은 `console.log`가 맡는다. 테스트 사이트나 광고 계정이 없어도 세 번 중 어느 때 호출되는지 볼 수 있다.

```javascript
const target = 'AW-DEMO_ID/DEMO_PURCHASE';
const first = { number: 'DEMO-ORDER-42', goodsTotal: 12000, justPaid: true };
const receipt = { ...first, justPaid: false };
const second = { ...first, number: 'DEMO-ORDER-43' };

for (const order of [first, receipt, second]) {
  reportAdsPurchase(order, target, console.log);
}
```

출력은 두 줄이다. 첫 번째 줄에 `DEMO-ORDER-42`, 다음 줄에 `DEMO-ORDER-43`이 보이면 된다. 실제 테스트 환경에서는 공통 Google 태그가 준비된 상태에서 `target`에 구매 액션에서 발급받은 값을 넣고, 결제 확정 처리에서 마지막 인자로 `window.gtag`를 넘긴다. 위의 반복문은 콘솔에서만 쓴다.

{% include tech-diagram.html diagram=page.diagram %}

## 주문번호를 넣었으니 두 번 보내도 될까?

Google Ads는 **같은 전환 액션에 같은 거래 ID**가 다시 들어오면 중복 전환을 걸러낸다. 그렇다고 브라우저가 두 번째 요청을 보내기 전에 막아 주는 건 아니다. 완료 페이지에서 매번 구매 태그가 나간다면 먼저 호출 조건을 고치자.

반대로 화면을 열 때마다 `Date.now()`로 거래 ID를 만들면 영수증을 다시 열 때마다 새 번호가 붙는다. 상품 코드 `NOTE-BLUE-01`을 넣으면 이번엔 다른 주문까지 같은 번호로 묶인다. 이럴 때 쓰려고 쇼핑몰에서 이미 만들어 둔 값이 주문번호다.

## Tag Assistant에서 어디를 볼까

[Tag Assistant](https://tagassistant.google.com/)에 테스트 사이트를 연결하고 Google Ads의 `AW-` 태그를 선택한다. 구매를 마친 시점의 전환 이벤트를 열어 전송 대상과 거래 ID, 금액, 통화를 방금 만든 주문과 비교해 보자.

| 테스트 행동 | 추가 구매 호출 | 확인할 값 |
| --- | ---: | --- |
| 카드 인증창 닫기 | 0회 | 구매 라벨로 전송한 이벤트가 없어야 한다 |
| 첫 주문 결제 | 1회 | `DEMO-ORDER-42`, 12000, KRW |
| 영수증 새로고침 | 0회 | 첫 주문과 같은 영수증이 열린다 |
| 같은 노트 재구매 | 1회 | `DEMO-ORDER-43`, 12000, KRW |

두 주문의 금액이 같아서 전환 가치가 고정돼 있어도 위 테스트는 통과한다. 금액까지 검증하려면 마지막에 **한 번에 두 권**을 사 보자. 상품 합계가 24,000원으로 바뀌어야 한다.

여기서 확인한 건 쇼핑몰이 보낸 구매 신호다. 사이트 주소를 직접 입력해 만든 테스트 주문이라면 연결할 광고 클릭이 없을 수도 있다. 광고 보고서에서 구매가 두 건 늘었는지로 이 테스트의 성공 여부를 판단하면 애초에 다른 숫자를 비교하게 된다.

## 참고 문서

- [Google Ads · 거래별 전환 가치 추적](https://support.google.com/google-ads/answer/6095947?hl=ko_ALL)
- [Google Ads · 거래 ID를 사용한 중복 전환 최소화](https://support.google.com/google-ads/answer/6386790?hl=ko)
