const initialState = {
  analytics:{},
}

export const adminReducer = (state=initialState,action)=>{
  switch(action.type){
    case "FETCH_ANALYSIS":
      return {
        ...state,
        analytics:action.payload,
      }
    default:
      return state;
  }

}