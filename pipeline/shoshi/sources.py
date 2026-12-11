"""공식 API 클라이언트. 사이트 페이지를 긁지 않습니다(알리익스프레스 이용약관 3.2(a)는 자동 수집을 금지).

- AliExpress 어필리에이트 Open Platform API: ALI_APP_KEY, ALI_APP_SECRET, ALI_TRACKING_ID 필요
  (AliExpress Portals 가입 후 Open Platform에서 앱 등록. 사용자가 직접 가입해야 합니다.)
- 쿠팡 파트너스 Open API: COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY 필요
- 공공데이터포털 '제품 안전인증 및 리콜 정보'(국가기술표준원, data.go.kr 15116894): DATA_GO_KR_KEY 필요
  상세 주소는 활용신청 승인 뒤 화면에 나오는 요청 주소를 KC_RECALL_URL로 넣습니다.
키가 없으면 각 함수는 KeyMissing을 던지고, run.py는 --fixtures 데이터로 대신 돌립니다.
"""
import hashlib, hmac, json, os, time, urllib.parse, urllib.request
from datetime import datetime, timezone

class KeyMissing(RuntimeError):
    pass

def _env(*names):
    vals = [os.environ.get(n) for n in names]
    if not all(vals):
        raise KeyMissing("환경변수 필요: " + ", ".join(n for n, v in zip(names, vals) if not v))
    return vals

def _get(url, headers=None):
    req = urllib.request.Request(url, headers=headers or {"User-Agent": "shoshi-pipeline/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

# ---------- AliExpress (official affiliate API) ----------
ALI_GATEWAY = "https://api-sg.aliexpress.com/sync"

def ali_sign(params, secret):
    base = "".join(k + str(params[k]) for k in sorted(params))
    return hmac.new(secret.encode(), base.encode(), hashlib.sha256).hexdigest().upper()

def ali_query(keywords, page_size=50, page_no=1):
    app_key, secret, tracking = _env("ALI_APP_KEY", "ALI_APP_SECRET", "ALI_TRACKING_ID")
    p = {"app_key": app_key, "method": "aliexpress.affiliate.product.query", "sign_method": "sha256",
         "timestamp": str(int(time.time() * 1000)), "keywords": keywords, "page_size": str(page_size),
         "page_no": str(page_no), "target_currency": "KRW", "target_language": "KO",
         "ship_to_country": "KR", "tracking_id": tracking, "sort": "LAST_VOLUME_DESC"}
    p["sign"] = ali_sign(p, secret)
    data = _get(ALI_GATEWAY + "?" + urllib.parse.urlencode(p))
    res = data.get("aliexpress_affiliate_product_query_response", {}).get("resp_result", {}).get("result", {})
    return [ali_normalize(x) for x in res.get("products", {}).get("product", [])]

def _pct(v):
    try: return float(str(v).rstrip("%"))
    except (TypeError, ValueError): return None

def ali_normalize(x):
    return {"source": "aliexpress", "id": "ali-" + str(x.get("product_id")), "title": x.get("product_title"),
            "price_krw": _num(x.get("target_sale_price")), "positive_rate": _pct(x.get("evaluate_rate")),
            "review_count": x.get("lastest_volume") or 0,  # 판매량. 후기 수는 API가 주지 않아 신뢰도 근사치로만 씀
            "url": x.get("promotion_link") or x.get("product_detail_url"),
            "category_hint": " ".join(filter(None, [x.get("first_level_category_name"), x.get("second_level_category_name"), x.get("product_title")])),
            "shop_url": x.get("shop_url")}

def _num(v):
    try: return round(float(v))
    except (TypeError, ValueError): return None

# ---------- Coupang Partners (official open API) ----------
CP_HOST = "https://api-gateway.coupang.com"
CP_SEARCH = "/v2/providers/affiliate_open_api/apis/openapi/products/search"

def cp_auth(method, path, query, access, secret):
    dt = datetime.now(timezone.utc).strftime("%y%m%dT%H%M%SZ")
    sig = hmac.new(secret.encode(), (dt + method + path + query).encode(), hashlib.sha256).hexdigest()
    return f"CEA algorithm=HmacSHA256, access-key={access}, signed-date={dt}, signature={sig}"

def cp_search(keyword, limit=10):
    access, secret = _env("COUPANG_ACCESS_KEY", "COUPANG_SECRET_KEY")
    query = urllib.parse.urlencode({"keyword": keyword, "limit": limit})
    auth = cp_auth("GET", CP_SEARCH, query, access, secret)
    data = _get(f"{CP_HOST}{CP_SEARCH}?{query}", {"Authorization": auth, "Content-Type": "application/json"})
    return [{"source": "coupang", "id": "cp-" + str(x.get("productId")), "title": x.get("productName"),
             "price_krw": x.get("productPrice"), "url": x.get("productUrl"), "rocket": x.get("isRocket"),
             "category_hint": (x.get("categoryName") or "") + " " + (x.get("productName") or "")}
            for x in data.get("data", {}).get("productData", [])]

# ---------- KC 인증·리콜 (data.go.kr 15116894) ----------
def kc_lookup(name):
    key, url = _env("DATA_GO_KR_KEY", "KC_RECALL_URL")
    q = urllib.parse.urlencode({"serviceKey": key, "type": "json", "productName": name[:40]})
    data = _get(url + ("&" if "?" in url else "?") + q)
    return data  # 응답 형식은 승인 뒤 확인해 match_recall에서 맞춥니다

def match_recall(product, recall_rows):
    title = (product.get("title") or "").lower()
    for r in recall_rows:
        model = str(r.get("modelName") or r.get("model") or "").lower().strip()
        if model and len(model) >= 4 and model in title:
            return r
    return None
