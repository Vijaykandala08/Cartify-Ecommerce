import { ClipLoader } from "react-spinners";
const Loader = ({text}) => {
  return (
    <div className="flex justify-center items-center w-full h-[450px]">
      <div className="flex flex-col items-center gap-1 ">
        <ClipLoader color="blue" size={70} />
        <p className="text-slate-800">{text ? text : "Please Wait..."}</p>
      </div>
    </div>
  );
};

export default Loader;
