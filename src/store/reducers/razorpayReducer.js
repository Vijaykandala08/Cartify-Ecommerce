const initialState = {
  razorpayOrderId : null,
  amount: 0,
  loading : false,
  error:null
};

export const razorpayReducer = (state = initialState,action)=>{
  switch (action.type) {
    case "RAZORPAY_ORDER_REQUEST":
      return {...state,loading:true,error:null};

    case "RAZORPAY_ORDER_SUCCESS":
      return {
        ...state,
        loading:false,
        razorpayOrderId:action.payload.razorpayOrderId,
        amount:action.payload.amount,
      };
    
      case "RAZORPAY_ORDER_FAIL":
        return {...state,loading:false,error:action.payload};
      
      case "RAZORPAY_CONFIRM_REQUEST":
        return {...state,loading:true};
      case "RAZORPAY_CONFIRM_SUCCESS":
        return {...state,loading:false,success:true};
      case "RAZORPAY_CONFIRM_FAIL":
        return { ...state, loading: false, error: action.payload };
      default:
        return state;

  }
};