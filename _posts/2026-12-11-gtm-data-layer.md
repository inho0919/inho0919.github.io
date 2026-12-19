---
title: "Google Tag Manager 3편 — 변수와 dataLayer"
description: "주문 완료 주소는 늘 같은데 주문번호와 금액은 매번 다르다. 쇼핑몰이 넘긴 값을 GTM 미리보기에서 직접 꺼내 보자."
section: tech-notes
topic: MarTech
subtopic: Trackers
series_order: 18
diagram:
  src: /assets/images/trackers/gtm-data-layer.svg
  alt: "주문 확정 이벤트에서 ecommerce 아래의 transaction_id는 DEMO-ORDER-42, value는 12000, currency는 KRW다. items 배열에는 파란 줄노트 한 권이 들어 있다."
  notes:
    - label: 점으로 내려가기
      text: ecommerce 안의 value를 꺼내려면 변수에 ecommerce.value를 입력한다.
    - label: 상품이 여러 개라면
      text: 주문번호와 금액은 주문에 한 번씩 들어간다. 상품 정보는 items 안에 여러 줄이 들어갈 수 있다.
---

Kapship에서 파란 줄노트를 한 권 샀다. 주문 완료 화면에 금액이 이렇게 찍혀 있다.

| 항목 | 금액 |
| --- | ---: |
| 상품 금액 | 12,000원 |
| 배송비 | 0원 |
| 결제 금액 | 12,000원 |

개발자 도구로 화면을 열어 보면 `12,000원`이 두 군데 있다. 어느 쪽을 읽어도 이번 주문은 12,000원이다. 근데 다음 주문부터 배송비가 붙으면 어떨까?

계산을 마친 쇼핑몰은 이미 상품 금액과 배송비를 따로 가지고 있다. 이 값을 태그에서 쓰고 싶을 때 사이트와 GTM 사이에 두는 게 **데이터 영역**(dataLayer)이다.

## 주문이 끝난 시점에 값을 넣는다

앞에서 링크 주소는 GTM의 기본 제공 변수 `Click URL`로 읽었다. 주문번호와 상품 목록은 사이트마다 저장해 둔 곳이 다르다. 여기선 쇼핑몰 개발자가 주문 결과를 아래 형태로 넘겨주기로 했다고 하자.

아래 코드는 파란 줄노트 한 권을 주문한 **테스트 데이터**다. GTM만 설치한 테스트 사이트에서 미리보기를 연결하고, 테스트 페이지의 개발자 도구 콘솔에서 한 번 실행해 볼 수 있다. 이미 구매 태그가 연결된 운영 사이트에서 실행하면 가짜 구매가 전송될 수 있다.

```javascript
window.dataLayer = window.dataLayer || [];
window.dataLayer.push({ ecommerce: null });
window.dataLayer.push({
  event: "kapship_order_confirmed",
  ecommerce: {
    transaction_id: "DEMO-ORDER-42",
    value: 12000,
    currency: "KRW",
    items: [
      {
        item_id: "NOTE-BLUE-01",
        item_name: "파란 줄노트",
        price: 12000,
        quantity: 1
      }
    ]
  }
});
```

첫 줄은 이미 쓰고 있는 배열이 있으면 그대로 이어 쓴다. 여기서 `window.dataLayer = []`로 다시 만들어 버리면 앞에서 GTM에 연결해 둔 배열을 덮어쓰게 된다.

첫 번째 `push`는 이전 상품 조회나 장바구니 정보가 이번 주문에 섞이지 않게 `ecommerce`를 비운다. 두 번째 `push`에 주문 확정 신호와 그때의 주문 정보를 같이 넣었다. `kapship_order_confirmed`는 Kapship에서 정한 이벤트 이름이다.

금액은 `"12,000원"` 대신 숫자 `12000`으로 넣었다. 통화는 따로 `KRW`라고 적었다. 이 예시에서 `value`는 각 상품의 단가에 수량을 곱해 합친 금액이다. 배송비가 3,000원 붙어 카드로 15,000원을 결제해도 상품 금액은 12,000원이다. GA4에는 배송비를 `shipping`으로 따로 보낼 수 있다.

{% include tech-diagram.html diagram=page.diagram %}

## GTM에서 주문번호를 읽어 보자

GTM 작업공간에서 **변수 → 사용자 정의 변수 → 새로 만들기**를 누른다. 변수 구성에서 **데이터 영역 변수**를 선택하고 버전은 **2**로 설정한다. 버전 2는 점으로 구분한 경로를 따라 안쪽 값을 읽는다.

처음엔 이름을 두 번 입력하는 게 좀 헷갈린다. 변수 맨 위의 이름은 내가 목록에서 알아보려고 붙이는 이름이다. 반면 **데이터 영역 변수 이름**은 쇼핑몰에서 보내는 값과 정확히 맞춰야 한다.

| 목록에서 보일 이름 | 데이터 영역 변수 이름 | 예시에서 읽힐 값 |
| --- | --- | --- |
| DLV - 주문번호 | `ecommerce.transaction_id` | `DEMO-ORDER-42` |
| DLV - 상품 금액 | `ecommerce.value` | `12000` |
| DLV - 통화 | `ecommerce.currency` | `KRW` |
| DLV - 상품 목록 | `ecommerce.items` | 상품 한 개가 든 배열 |

`DLV`는 Data Layer Variable의 약자다. 나는 여기서 변수 유형을 한눈에 알아보려고 이름 앞에 붙였다. 이번엔 값을 확인하려고 변수 네 개를 만들었지만, 다음 편처럼 전자상거래 데이터를 통째로 읽는 태그라면 네 개를 일일이 연결할 필요는 없다.

## 주문번호가 undefined로 나온다면

변수를 저장했으면 미리보기를 다시 연결한다. 새로 열린 테스트 페이지에서 위 주문 예제를 한 번 실행하고, Tag Assistant 왼쪽 이벤트 목록에서 **kapship_order_confirmed**를 선택한다.

1. **데이터 영역** 탭에서 이번 메시지의 `ecommerce` 안에 `transaction_id`가 있는지 본다.
2. **변수** 탭에서 `DLV - 주문번호`가 `DEMO-ORDER-42`인지 확인한다.
3. 같은 화면에서 금액의 자료형도 본다. 숫자 `12000`과 문자열 `"12000"`은 화면에 비슷하게 찍힌다.

데이터 영역에는 번호가 있는데 변수만 `undefined`라면 입력한 경로부터 본다. 예제에서 `transaction_id`만 입력하면 바깥쪽에서 찾게 된다. 앞에 `ecommerce.`가 있어야 한다.

반대로 마지막 메시지에는 금액이 있는데 주문 확정 이벤트를 선택했을 때만 안 보일 수도 있다. 아래처럼 순서가 뒤집힌 경우다. **잘못된 예시**라서 실행할 필요는 없다.

```javascript
window.dataLayer.push({ ecommerce: null });
window.dataLayer.push({ event: "kapship_order_confirmed" });
window.dataLayer.push({ ecommerce: { value: 12000 } });
```

GTM은 앞에 들어온 메시지부터 처리한다. 두 번째 줄에서 구매 태그가 실행되면 세 번째 줄의 금액을 아직 못 읽는다. 페이지를 다 읽은 뒤 콘솔에서 배열만 펼쳐 보면 금액이 떡하니 들어 있어서 놓치기 쉽다.

그래서 확인할 때는 **태그가 실행되는 바로 그 이벤트**를 선택한다. 이제 주문번호와 금액이 제대로 보이면 다음 글에서 이 신호를 GA4의 `purchase`에 연결해 보자.

## 참고 문서

- [Google 태그 관리자 데이터 영역과 메시지 처리 순서](https://developers.google.com/tag-platform/tag-manager/datalayer?hl=ko)
- [웹용 사용자 정의 변수 유형](https://support.google.com/tagmanager/answer/7683362?hl=ko)
- [GTM으로 GA4 전자상거래 이벤트 측정하기](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce?client_type=gtm&hl=ko)
