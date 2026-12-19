---
title: "Google Tag Manager 4편 — 구매 이벤트 연결하기"
description: "GTM의 트리거에도, GA4 이벤트 태그에도 이벤트 이름을 적는 칸이 있다. 파란 줄노트를 한 권 팔았을 때 두 칸에 뭘 적을까?"
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 19
diagram:
  src: /assets/images/trackers/gtm-purchase.svg
  alt: "Kapship이 dataLayer에 넣은 kapship_order_confirmed를 GTM의 맞춤 이벤트 트리거가 감지한다. GA4 이벤트 태그는 같은 주문 정보를 purchase라는 이름으로 보낸다."
  notes:
    - label: 트리거에서 찾는 이름
      text: 쇼핑몰이 주문을 확정했을 때 넣어 준 kapship_order_confirmed다.
    - label: GA4에 보낼 이름
      text: 구매를 뜻하는 purchase다. 주문번호와 금액은 쇼핑몰에서 받은 값을 그대로 쓴다.
---

앞에서 Kapship이 파란 줄노트 한 권을 팔고 `dataLayer`에 주문 정보를 넣었다. 근데 GA4에서 구매를 뜻하는 이벤트 이름은 `purchase`다. 쇼핑몰에서 넣어 준 이름은 `kapship_order_confirmed`인데, 개발자한테 이름을 바꿔 달라고 해야 할까?

그대로 써도 된다. GTM에서 **어떤 이벤트가 들어오면 태그를 실행할지**와 **그때 GA4에 무슨 이름으로 보낼지**를 따로 정할 수 있다.

{% include tech-diagram.html diagram=page.diagram %}

## 앞에서 넣은 주문부터 확인해 보자

테스트 쇼핑몰의 주문 완료 화면에도 GTM 웹 컨테이너가 설치돼 있고, 테스트용 GA4 웹 스트림에 연결한 Google 태그가 구매 태그보다 먼저 실행된다고 하자. 쇼핑몰은 서버에서 결제 성공을 확인한 뒤 [GTM 3편에서 다룬 dataLayer 예제](/notes/gtm-data-layer/)와 같은 형태로 주문 정보를 넘겨준다.

그 주문을 처리한 탭에서 새로고침하기 전에 `F12`를 누르고 `Console`을 열어 보자. 아래 코드는 현재 페이지에 남은 주문 확정 기록을 읽기만 한다. 확인한다고 앞의 `push`를 한 번 더 실행하면 태그도 한 번 더 실행될 수 있다.

```javascript
console.table(
  (window.dataLayer || [])
    .filter(row => row?.event === "kapship_order_confirmed")
    .map(({ ecommerce: order }) => ({
      id: order?.transaction_id,
      value: order?.value,
      currency: order?.currency,
      item: order?.items?.[0]?.item_id,
      quantity: order?.items?.[0]?.quantity
    }))
)
```

| id | value | currency | item | quantity |
| --- | ---: | --- | --- | ---: |
| DEMO-ORDER-42 | 12000 | KRW | NOTE-BLUE-01 | 1 |

테스트 주문 한 건에 이 한 줄이 기대값이다. 여기선 보기 편하게 첫 상품만 꺼냈다. 실제로 GA4에 넘길 때는 `items` 배열 전체가 필요하다. 이 페이지를 떠났다가 돌아오면 이전 페이지의 `dataLayer`가 남아 있지 않을 수도 있다.

## GTM에서 이벤트 이름 두 군데 채우기

먼저 GTM의 **트리거 → 새로 만들기**에서 맞춤 이벤트를 고른다. 이름은 관리하기 편하게 ‘주문 확정’으로 저장하자. 그다음 **태그 → 새로 만들기**에서 Google 애널리틱스의 GA4 이벤트를 고르고 ‘GA4 구매’로 저장한다.

| 설정 위치 | 입력하거나 선택할 값 |
| --- | --- |
| 트리거의 이벤트 이름 | `kapship_order_confirmed` |
| 트리거 실행 조건 | 모든 맞춤 이벤트. 정규 표현식 사용은 끈다. |
| 태그의 측정 ID | 테스트용 GA4 웹 스트림의 측정 ID. `G-`로 시작한다. |
| 태그의 이벤트 이름 | `purchase` |
| 태그의 설정 더보기 → 전자상거래 | 전자상거래 데이터 전송을 켜고 데이터 소스로 **데이터 영역**을 고른다. |
| 태그 하단의 트리거 | 앞에서 저장한 ‘주문 확정’ |

‘모든 맞춤 이벤트’라고 해서 장바구니에 담을 때도 이 태그가 실행되진 않는다. 위에서 입력한 이름이 일치해야 한다. 여기에 페이지 주소 같은 별도 조건을 더 걸지 않았다는 뜻이다.

Google 문서에는 태그의 이벤트 이름에 기본 제공 변수인 `Event`를 넣는 예제도 있다. 사이트에서 보낸 이름을 그대로 쓸 때 편하다. 근데 여기서 그렇게 하면 GA4에도 `kapship_order_confirmed`로 들어간다. 그래서 이번엔 직접 `purchase`라고 적었다.

## 주문번호랑 금액은 어디에 적나

이미 `ecommerce` 안에 GA4가 읽을 수 있는 이름으로 넣어 뒀다. 위에서 데이터 영역을 골랐으니 태그의 이벤트 매개변수에 같은 값을 하나씩 다시 등록할 필요가 없다.

| 쇼핑몰이 넘긴 값 | GA4 구매 이벤트에서 확인할 값 |
| --- | --- |
| `ecommerce.transaction_id` | `transaction_id`가 `DEMO-ORDER-42` |
| `ecommerce.value`, `ecommerce.currency` | `value`가 숫자 `12000`, `currency`가 `KRW` |
| `ecommerce.items` | `items`에 파란 줄노트(`NOTE-BLUE-01`) 한 종류. 단가 `12000`, 수량 `1` |

노트를 두 권 사면 어떻게 될까? `price`는 여전히 `12000`이고 `quantity`가 `2`, `value`가 `24000`이다. 배송비가 3,000원 붙어서 카드로 27,000원을 긁었더라도 `value`는 24,000원이다. GA4의 구매 금액은 상품별 단가에 수량을 곱해서 더한다. 배송비와 세금은 각각 `shipping`, `tax`에 따로 넣는다.

## 같은 주문을 다시 열어 보면

GTM의 **미리보기**로 연결한 뒤 새 테스트 주문을 한 건 결제한다. Tag Assistant에서 `kapship_order_confirmed`를 선택했을 때 ‘GA4 구매’가 한 번 실행돼야 한다. 이제 같은 완료 화면을 새로고침해 보자. 이때는 구매 태그가 추가로 실행되면 안 된다.

주문 기능이 없는 테스트 페이지라면 연결한 뒤 GTM 3편의 주문 예제를 콘솔에서 한 번 실행해서 태그가 연결됐는지까지 볼 수 있다. 새로고침이나 주문 내역 재조회 때 쇼핑몰이 어떻게 동작하는지는 실제 주문 기능을 붙인 뒤에 확인해야 한다.

완료 화면을 열 때마다 주문 조회 결과를 그대로 `push`하면, 어제 산 노트의 영수증을 오늘 다시 열어도 구매 태그가 실행된다. 쇼핑몰에서 주문 상태가 처음 결제 완료로 바뀐 경우에만 구매 정보를 넘기는지 확인하자. 주문 내역을 조회하는 코드와 결제를 확정하는 코드가 같은 화면을 쓰면 특히 헷갈리기 쉽다.

GA4는 같은 거래 ID로 들어온 구매의 중복을 걸러 낼 수 있다. 그래도 브라우저가 두 번 보낸 사실까지 없어지진 않는다. **같은 주문엔 같은 ID, 새 주문엔 새 ID**를 쓴다. 빈 문자열이나 예제 주문번호를 모든 주문에 넣어 두면 서로 다른 구매까지 한 건으로 처리될 수 있다.

{% assign next_tracker = site.posts | where: 'url', '/notes/gtm-preview-publish/' | first %}{% if next_tracker %}[마지막 편](/notes/gtm-preview-publish/){% else %}마지막 편{% endif %}에서는 미리보기에서 태그가 한 번 실행됐는데도 구매가 두 번 전송되는 경우를 살펴보자.

## 참고 문서

- [Google 태그 관리자 도움말 — 맞춤 이벤트 트리거](https://support.google.com/tagmanager/answer/7679219?hl=ko)
- [Google 애널리틱스 개발자 문서 — GTM으로 전자상거래 측정](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce?client_type=gtm&hl=ko)
- [Google 애널리틱스 개발자 문서 — purchase 매개변수](https://developers.google.com/analytics/devguides/collection/ga4/reference/events#purchase)
- [Google 애널리틱스 도움말 — 거래 ID로 중복 줄이기](https://support.google.com/analytics/answer/12313109?hl=ko)
