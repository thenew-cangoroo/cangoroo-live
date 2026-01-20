import { FaInstagram, FaYoutube, FaXTwitter, FaTiktok } from "react-icons/fa6";

export default function Footer() {
  return (
    <footer className="bg-[#FFF2F5] border-t border-pink-200/60">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* LEFT — 브랜드 */}
          <div>
            <div className="text-sm font-semibold text-neutral-900">
              캥고루 Live
            </div>
            <div className="mt-2 text-xs text-neutral-700 leading-relaxed">
              내한 공연 · 콘서트 · 뮤지컬 소식을
              <br />
              보기 좋게 모아주는 문화 큐레이션 플랫폼
            </div>
          </div>

          {/* CENTER — 회사 정보 */}
          <div className="text-xs text-neutral-700">
            <div className="font-semibold mb-2 text-neutral-900">CONTACT</div>
            <div>commerce@ringcross.com</div>
            <div className="mt-1">서울시 송파구 법원로 9길 26, D동 110호</div>
          </div>

          {/* RIGHT — SNS ICONS */}
          <div>
            <div className="text-xs font-semibold mb-2 text-neutral-900">
              FOLLOW US
            </div>

            <div className="flex items-center gap-4 text-neutral-800">
              <a
                href="https://www.instagram.com/cangoroo.co.kr/"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <FaInstagram size={20} />
              </a>

              <a
                href="https://www.youtube.com/@%EC%BA%94%EA%B3%A0%EB%A3%A8"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <FaYoutube size={20} />
              </a>

              <a
                href="https://x.com/Cangoroo_kr"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <FaXTwitter size={20} />
              </a>

              <a
                href="https://www.tiktok.com/@cangoroo.kr"
                target="_blank"
                className="hover:text-[#ff4d6d] transition"
              >
                <FaTiktok size={20} />
              </a>
            </div>
          </div>
        </div>

        {/* 하단 저작권 */}
        <div className="mt-8 pt-6 border-t border-pink-200 text-center text-xs text-neutral-600">
          © {new Date().getFullYear()} Cangoroo Live. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
