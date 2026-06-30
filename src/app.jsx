import logo from "./assets/logo.png";

export default function App() {
  const scrollToP2 = () => {
    const target = document.getElementById("p2");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="text-gray-200">
      <nav className="m-5 mx-20 rounded-2xl border border-white/20 h-[5vw] bg-black/10 backdrop-blur-xs grid grid-cols-3 justify-between gap-5 px-10 items-center text-[1.3vw]">
        <div className="flex flex-row p-2 justify-start items-center gap-2">
          <img src={logo} className="h-[2.7vw]" />
          <h1 className="text-[2.2vw] tektur">Querio</h1>
        </div>
        <h1 className=" flex justify-center items-center tektur hover:scale-110 duration-300 ease-in-out hover:text-white/30 cursor-pointer">
          Features
        </h1>
        <div className="flex justify-end items-center">
          <button
            className=" p-2 px-4 rounded-xl bg-white/70 border border-white/30 tektur text-[1vw] text-black hover:scale-105 ease-in-out duration-300 hover:bg-black hover:text-white/50 cursor-pointer"
            onClick={scrollToP2}
          >
            Get Started
          </button>
        </div>
      </nav>
      <div className="h-[50vh]"></div>
      <div className="flex flex-col justify-center items-center">
        <h1 className="text-white/85 text-[4vw] tektur">
          Chat with your Documents.
        </h1>
        <h2 className="text-white/60 text-[1.5vw]">
          Upload any document and ask anything.
        </h2>
        <h2 className="text-white/60 text-[1vw]">
          Querio Reads. Understands. Answers.
        </h2>
        <button className="mt-8 p-2 px-4 rounded-xl bg-white/85 border border-white/30 tektur text-[1.5vw] text-black hover:scale-105 ease-in-out duration-300 hover:bg-black hover:text-white/50 cursor-pointer"
        onClick={scrollToP2}>
          Get Started →
        </button>
      </div>
    </div>
  );
}
