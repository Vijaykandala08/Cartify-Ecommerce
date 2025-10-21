import { amber } from "@mui/material/colors";
import { selectUserCheckoutAddress } from "../actions";

const initialState = {
  user:null,
  address:[],
  selectedUserCheckoutAddress:null,
}
export const authReducer = (state=initialState,action)=>{
  switch (action.type) {
    case "LOGIN_USER":
      return {...state,user:action.payload};
    case "USER_ADDRESS" :
      return {...state,address:action.payload};
    case "SELECTED_CHECKOUT_ADDRESS":
      console.log("Payload received:", action.payload);
      localStorage.setItem("CHECKOUT_ADDRESS", JSON.stringify(action.payload));
      return {...state,selectedUserCheckoutAddress:action.payload};
    case "REMOVE_CHECKOUT_ADDRESS":
      return {...state,selectedUserCheckoutAddress:null};
    case "RAZORPAY_ORDER":
      return { ...state, razorpayOrderId: action.payload.razorpayOrderId,amount:action.payload.amount };

    case "REMOVE_RAZORPAY_ORDER":
      return { ...state, razorpayOrder: null };

    case "LOG_OUT":
      localStorage.removeItem("CHECKOUT_ADDRESS");
      return {
        user:null,
        address:[],
        selectUserCheckoutAddress:null,

      };
    
    default:
      return state;
  }
};
