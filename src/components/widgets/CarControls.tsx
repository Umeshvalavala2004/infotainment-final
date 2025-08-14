// import { useCar } from "./CarContext";

// const CarControls = () => {
//   const { carStatus, setCarStatus } = useCar();

//   const changeSpeed = (amount: number) => {
//     setCarStatus(prev => ({ ...prev, speed: Math.max(0, prev.speed + amount) }));
//   };

//   return (
//     <div className="p-6 bg-card rounded-lg space-y-4">
//       <h3 className="text-lg font-semibold">Vehicle Controls</h3>
//       <div className="flex space-x-2">
//         <button onClick={() => changeSpeed(10)} className="btn-primary">+10 KM/H</button>
//         <button onClick={() => changeSpeed(5)} className="btn-primary">+5 KM/H</button>
//         <button onClick={() => changeSpeed(-10)} className="btn-danger">-10 KM/H</button>
//         <button onClick={() => changeSpeed(-20)} className="btn-danger">-20 KM/H</button>
//       </div>
//       <div>
//         <input
//           type="number"
//           value={carStatus.speed}
//           onChange={(e) => setCarStatus(prev => ({ ...prev, speed: Number(e.target.value) }))}
//           className="border p-2 rounded"
//         />
//       </div>
//       <button onClick={() => setCarStatus(prev => ({ ...prev, speed: 0 }))} className="btn-danger">
//         Emergency Brake
//       </button>
//     </div>
//   );
// };

// export default CarControls;
