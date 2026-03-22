export default function HeroIcon() {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center rounded-[22px] border border-[rgba(212,175,55,0.45)] bg-[radial-gradient(circle_at_35%_30%,rgba(212,175,55,0.32),rgba(14,34,28,0.92))] shadow-gold">
      <div className="absolute inset-2 rounded-[18px] border border-[rgba(255,255,255,0.12)]" />
      <svg
        viewBox="0 0 80 80"
        className="relative h-10 w-10 text-[#f6df8a]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M18 40C18 28.9543 26.9543 20 38 20C50.1503 20 60 29.8497 60 42C60 51.9411 51.9411 60 42 60C32.6112 60 25 52.3888 25 43C25 35.268 31.268 29 39 29C45.0751 29 50 33.9249 50 40C50 44.9706 45.9706 49 41 49C36.5817 49 33 45.4183 33 41"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="53" cy="25" r="6" fill="currentColor" />
      </svg>
    </div>
  );
}
