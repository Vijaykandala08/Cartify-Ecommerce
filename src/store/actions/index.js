import api from "../../api/api";

export const fetchProducts = (queryString) => async (dispatch) => {
  try {
    dispatch({ type: "IS_FETCHING" });
    const { data } = await api.get(`/public/products?${queryString}`);
    dispatch({
      type: "FETCH_PRODUCTS",
      payload: data.content,
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalElements: data.totalElements,
      totalPages: data.totalPages,
      lastPage: data.lastPage,
    });
    dispatch({ type: "IS_SUCCESS" });
  } catch (error) {
    console.log(error);
    dispatch({
      type: "IS_ERROR",
      payload: error?.response?.data?.message || "Failed to fetch products",
    });
  }
};

export const fetchCategories = () => async (dispatch) => {
  try {
    dispatch({ type: "CATEGORY_LOADER" });
    const { data } = await api.get(`/public/categories`);
    console.log(data);
    dispatch({
      type: "FETCH_CATEGORIES",
      payload: data.content,
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalElements: data.totalElements,
      totalPages: data.totalPages,
      lastPage: data.lastPage,
    });
    dispatch({ type: "CATEGORY_SUCCESS" });
  } catch (error) {
    console.log(error);
    dispatch({
      type: "IS_ERROR",
      payload: error?.response?.data?.message || "Failed to fetch categories",
    });
  }
};

export const addToCart =
  (data, qty = 1, toast) =>
  (dispatch, getState) => {
    //Find the product
    const { products } = getState().products;
    const getProduct = products.find(
      (item) => item.productId === data.productId
    );
    //checks for stocks
    const isQuantityExist = getProduct.quantity >= qty;

    if (isQuantityExist) {
      dispatch({ type: "ADD_CART", payload: { ...data, quantity: qty } });
      localStorage.setItem("cartItems", JSON.stringify(getState().carts.cart));
      toast.success(`${data?.productName} added to the cart`);
    } else {
      toast.error("Out of stock");
    }
  };

export const increaseCartQuantity = 
    (data, toast, currentQuantity, setCurrentQuantity) =>
    (dispatch, getState) => {
        // Find the product
        const { products } = getState().products;
        
        const getProduct = products.find(
            (item) => item.productId === data.productId
        );

        const isQuantityExist = getProduct.quantity >= currentQuantity + 1;

        if (isQuantityExist) {
            const newQuantity = currentQuantity + 1;
            setCurrentQuantity(newQuantity);

            dispatch({
                type: "ADD_CART",
                payload: {...data, quantity: newQuantity },
            });
            localStorage.setItem("cartItems", JSON.stringify(getState().carts.cart));
        } else {
            toast.error("Quantity Reached to Limit");
        }

    };

    export const decreaseCartQuantity = (data,newQuantity) => (dispatch,getState) => {
      dispatch({
        type:"ADD_CART",
        payload:{...data,quantity:newQuantity}
      });
      localStorage.setItem("cartItems",JSON.stringify(getState().carts.cart))

    }

    export const removeFromCart = (data,toast) => (dispatch,getState)=>{
      dispatch({type:"REMOVE_CART",payload:data});
      toast.success(`${data.productName} removed from cart`);
      localStorage.setItem("cartItems",JSON.stringify(getState().carts.cart));
    }


export const authenticateSignInUser = (sendData,toast,reset,navigate,setLoader)=> async (dispatch) => {
  try {
    setLoader(true);
    const {data} = await api.post("/auth/signin",sendData);
    dispatch({type:"LOGIN_USER",payload:data});
    localStorage.setItem("auth",JSON.stringify(data));
    toast.success("Login Successfully");
    reset();
    navigate("/");

  } catch(error){
    console.log(error);
    toast.error(error?.response?.data?.message || "Internal Server Error") 

  } finally {
    setLoader(false);
  }
}

export const registerNewUser = (sendData,toast,reset,navigate,setLoader)=> async (dispatch) => {
  try {
    setLoader(true);
    const {data} = await api.post("/auth/signup",sendData);
    reset();
    toast.success(data?.message || "User Registered Successfully");
    navigate("/login");

  } catch(error){
    console.log(error);
    toast.error(error?.response?.data?.message || error?.response?.data?.password ||  "Internal Server Error") 

  } finally {
    setLoader(false);
  }
}

export const LogOutUser = (navigate)=>(dispatch)=>{
  dispatch({type:"LOG_OUT"});
  dispatch({type:"CLEAR_CART"});
  localStorage.removeItem("auth");
  navigate("/login");
}


export const addUpdateUserAddress = (sendData,toast,addressId,setOpenAddressModal)=> async (dispatch,getState) => {
  dispatch({type:"BUTTON_LOADER"});
  try {
    if(!addressId){
      const {data} = await api.post("/addresses",sendData);
      toast.success("Address saved successfully");
    } else {
      await api.put(`/addresses/${addressId}`,sendData);
      toast.success("Address updated successfully");
    }
    dispatch(getUserAddress());
    dispatch({type:"IS_SUCCESS"});

  } catch(error){
    console.log(error);
    toast.error(error?.response?.data?.message || error?.response?.data?.password ||  "Internal Server Error") ;
    dispatch({type:"IS_ERROR",payload:null});

  } finally {
     setOpenAddressModal(false);
  }

}

export const getUserAddress = () => async (dispatch,toast,getState) => {
  try {
    dispatch({ type: "IS_FETCHING" });
    const { data } = await api.get(`/addresses`);
    dispatch({type:"USER_ADDRESS",payload:data});
    dispatch({type:"IS_SUCCESS"});
  } catch (error) {
    console.log(error);
    dispatch({
      type: "IS_ERROR",
      payload: error?.response?.data?.message || "Failed to fetch user addresses",
    });
  }
};

export const selectUserCheckoutAddress = (address) => {
  return {
    type:"SELECTED_CHECKOUT_ADDRESS",
    payload:address,
  }
}

export const deleteUserAddress = (toast,addressId,setOpenDeleteModal) => async (dispatch,getState) => {
  try {
    dispatch({ type: "BUTTON_LOADER" });
    await api.delete(`/addresses/${addressId}`);
    dispatch({type:"IS_SUCCESS"});
    dispatch(getUserAddress());
    dispatch(clearCheckoutAddresses());
    toast.success("Address deleted successfully");
  } catch (error) {
    console.log(error);
    dispatch({
      type: "IS_ERROR",
      payload: error?.response?.data?.message || "Some Error Occured",
    });
  } finally {
    setOpenDeleteModal(false);
  }
};

export const clearCheckoutAddresses = () => async (dispatch, getState) => {
  dispatch({
    type: "REMOVE_CHECKOUT_ADDRESS",
  });
};

export const addPaymentMethod = (method) => {
  return {
    type: "ADD_PAYMENT_METHOD",
    payload: method,
  }
};

export const createUserCart = (sendCartItems) => async (dispatch,getState) => {
  try {
    dispatch({ type: "IS_FETCHING" });
    await api.post('/cart/create',sendCartItems);
    await dispatch(getUserCart());

  } catch (error) {
    console.log(error);
    dispatch({
      type: "IS_ERROR",
      payload: error?.response?.data?.message || "Failed to create cart Items",
    });
  }
};

export const getUserCart = () => async (dispatch,getState) => {
  try {
    dispatch({ type: "IS_FETCHING" });
    const {data} = await api.get('/carts/users/cart');
    dispatch({ type: "GET_USER_CART_PRODUCTS", 
               payload: data.products,
               totalPrice: data.totalPrice,
               cartId: data.cartId 
    });
    localStorage.setItem("cartItems",JSON.stringify(getState().carts.cart));
    dispatch({type:"IS_SUCCESS"});
    
  } catch (error) {
    console.log(error);
    dispatch({
      type: "IS_ERROR",
      payload: error?.response?.data?.message || "Failed to fetch cart Items",
    });
  }
};``

export const createRazorpayOrder = (sendData,toast) => async (dispatch, getState) => {
    try {
        dispatch({ type: "IS_FETCHING" });

        const { data } = await api.post("/order/razorpay-order", sendData);

        // Save order in redux + localStorage
        dispatch({ type: "RAZORPAY_ORDER", payload:{
          razorpayOrderId:data.id,
          amount:data.amount / 100,
        }, });
        localStorage.setItem("razorpay-order", JSON.stringify(data));

        dispatch({ type: "IS_SUCCESS" });
    } catch (error) {
        console.log(error);
        toast.error(error?.response?.data?.message || "Failed to create Razorpay order");
    }
};

export const razorpayPaymentConfirmation = 
    (sendData,setErrorMessage,setLoading, toast) => async (dispatch, getState) => {
        try {
            const response = await api.post("/order/users/payments/razorpay", sendData
      );
            if (response.data) {
                // Cleanup after success
                localStorage.removeItem("CHECKOUT_ADDRESS");
                localStorage.removeItem("cartItems");
                localStorage.removeItem("razorpay-order");

                dispatch({ type: "REMOVE_RAZORPAY_ORDER" });
                dispatch({ type: "CLEAR_CART" });

                toast.success("Order Accepted");
            } else {
              setErrorMessage("Payment Failed.Please try again")
            }
        } catch (error) {
            setErrorMessage("Payment Failed.Please try again")
        } finally {
            setLoading(false);
        }
    };


export const analyticsAction =()=> async (dispatch,getState)=>{
  try {
    dispatch({ type: "IS_FETCHING" });
    const {data} = await api.get('/admin/app/analytics');
    dispatch({
      type:"FETCH_ANALYSIS",
      payload:data
    })
    dispatch({type:"IS_SUCCESS"})

  } catch(error){
    dispatch({
      type:"IS_ERROR",
      payload:error?.response?.data?.message || "Failed to fetch analytics data"
    })
    
  }
}

export const getDashboardOrders = (queryString,isAdmin) => async (dispatch) => {
  try {
    dispatch({ type: "IS_FETCHING" });
    const endpoint = isAdmin ? "/admin/orders" : "/seller/orders";
    const { data } = await api.get(`${endpoint}?${queryString}`);
    dispatch({
      type: "GET_ADMIN_ORDERS",
      payload: data.content,
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalElements: data.totalElements,
      totalPages: data.totalPages,
      lastPage: data.lastPage,
    });
    dispatch({ type: "IS_SUCCESS" });
  } catch (error) {
    console.log(error);
    dispatch({
      type: "IS_ERROR",
      payload: error?.response?.data?.message || "Failed to fetch orders data",
    });
  }
};

export const updateOrderStatusFromDashboard = (orderId,orderStatus,toast,setLoader,isAdmin)=> async (dispatch,getState) => {
  try {
     setLoader(true);
     const endpoint = isAdmin ? "/admin/orders" : "/seller/orders";
      const {data} = await api.put(`${endpoint}/${orderId}/status`,{status:orderStatus});
      toast.success(data.message || "Order updated successfully");
      await dispatch(getDashboardOrders());
  } catch(error){
    console.log(error);
    toast.error(error?.response?.data?.message || error?.response?.data?.password ||  "Internal Server Error") ;

  } finally {
     setLoader(false);
  }

}

export const dashboardProductsAction = (queryString,isAdmin) => async (dispatch) => {
  try {
    dispatch({ type: "IS_FETCHING" });
    const endpoint = isAdmin ? "/admin/products/" : "/seller/products/";
    const { data } = await api.get(`${endpoint}?${queryString}`);
    dispatch({
      type: "FETCH_PRODUCTS",
      payload: data.content,
      pageNumber: data.pageNumber,
      pageSize: data.pageSize,
      totalElements: data.totalElements,
      totalPages: data.totalPages,
      lastPage: data.lastPage,
    });
    dispatch({ type: "IS_SUCCESS" });
  } catch (error) {
    console.log(error);
    dispatch({
      type: "IS_ERROR",
      payload: error?.response?.data?.message || "Failed to fetch dashboard products",
    });
  }
};


export const updateProductFormDashboard = (sendData,toast,reset,setLoader,setOpen,isAdmin) => async (dispatch) => {
  try {
    setLoader(true);
    const endpoint = isAdmin ? "/admin/products/" : "/seller/products/";
    await api.put(`${endpoint}${sendData.id}`,sendData);
    toast.success("Product updated successfully");
    reset();
    setLoader(false);
    setOpen(false);
    await dispatch(dashboardProductsAction());
  } catch(error){
    toast.error(error?.response?.data?.description || "Product update failed");

  }

}

export const deleteProduct = (setLoader,productId,toast,setOpenDeleteModal,isAdmin) => async (dispatch,getState) => {
  try {
    setLoader(true);
    const endpoint = isAdmin ? "/admin/products/" : "/seller/products/";
    await api.delete(`${endpoint}${productId}`);
    toast.success("Product Deleted successfully");
    await dispatch(dashboardProductsAction());
    setLoader(false);
    setOpenDeleteModal(false);
  } catch (error) {
    console.log(error);
    toast.error(error?.response?.data?.message || "Some Error Occured");
  }
};

export const updateProductImageFromDashboard = (formData,productId,toast,setLoader,setOpen,isAdmin) => async (dispatch) => {
  try {
    setLoader(true);
    const endpoint = isAdmin ? "/admin/products/" : "/seller/products/";
    await api.put(`${endpoint}${productId}/image`,formData);
    toast.success("Image Upload successfully");
    setLoader(false);
    setOpen(false);
    await dispatch(dashboardProductsAction());
  } catch(error){
    toast.error(error?.response?.data?.description || "Product Image upload failed");

  }

}

export const addNewProductFromDashboard = (sendData,toast,reset,setLoader,setOpen,isAdmin) => async (dispatch,getState) =>  {
  try {
    setLoader(true);
    const endpoint = isAdmin ? "/admin/categories/" : "/seller/categories/";
    await api.post(`${endpoint}${sendData.categoryId}/product`,sendData);
    toast.success("Product created successfully");
    reset();
    setOpen(false);
    await dispatch(dashboardProductsAction());

  } catch (error){
    console.log(error);
    toast.error(error?.response?.data?.description || "Product creation failed");
  } finally {
    setLoader(false);
  }
}

export const getAllCategoriesDashboard = (queryString) => async (dispatch) => {
  dispatch({ type: "CATEGORY_LOADER" });
  try {
    const { data } = await api.get(`/public/categories?${queryString}`);
    dispatch({
      type: "FETCH_CATEGORIES",
      payload: data["content"],
      pageNumber: data["pageNumber"],
      pageSize: data["pageSize"],
      totalElements: data["totalElements"],
      totalPages: data["totalPages"],
      lastPage: data["lastPage"],
    });

    dispatch({ type: "CATEGORY_SUCCESS" });
  } catch (err) {
    console.log(err);

    dispatch({
      type: "IS_ERROR",
      payload: err?.response?.data?.message || "Failed to fetch categories",
    });
  }
};

export const createCategoryDashboardAction =
  (sendData, setOpen, reset, toast) => async (dispatch, getState) => {
    try {
      dispatch({ type: "CATEGORY_LOADER" });
      await api.post("/admin/categories", sendData);
      dispatch({ type: "CATEGORY_SUCCESS" });
      reset();
      toast.success("Category Created Successful");
      setOpen(false);
      await dispatch(getAllCategoriesDashboard());
    } catch (err) {
      console.log(err);
      toast.error(
        err?.response?.data?.categoryName || "Failed to create new category"
      );

      dispatch({
        type: "IS_ERROR",
        payload: err?.response?.data?.message || "Internal Server Error",
      });
    }
  };

export const updateCategoryDashboardAction =
  (sendData, setOpen, categoryID, reset, toast) =>
  async (dispatch, getState) => {
    try {
      dispatch({ type: "CATEGORY_LOADER" });

      await api.put(`/admin/categories/${categoryID}`, sendData);

      dispatch({ type: "CATEGORY_SUCCESS" });

      reset();
      toast.success("Category Update Successful");
      setOpen(false);
      await dispatch(getAllCategoriesDashboard());
    } catch (error) {
      console.log(error);
      toast.error(
        error?.response?.data?.categoryName || "Failed to update category"
      );

      dispatch({
        type: "IS_ERROR",
        payload: err?.response?.data?.message || "Internal Server Error",
      });
    }
  };

export const deleteCategoryDashboardAction =
  (setOpen, categoryID, toast) => async (dispatch, getState) => {
    try {
      dispatch({ type: "CATEGORY_LOADER" });

      await api.delete(`/admin/categories/${categoryID}`);

      dispatch({ type: "CATEGORY_SUCCESS" });

      toast.success("Category Delete Successful");
      setOpen(false);
      await dispatch(getAllCategoriesDashboard());
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.message || "Failed to delete category");
      dispatch({
        type: "IS_ERROR",
        payload: err?.response?.data?.message || "Internal Server Error",
      });
    }
  };
  
export const getAllSellersDashboard =
  (queryString) => async (dispatch, getState) => {
    const { user } = getState().auth;
    try {
      dispatch({ type: "IS_FETCHING" });
      const { data } = await api.get(`/auth/sellers?${queryString}`);
      dispatch({
        type: "GET_SELLERS",
        payload: data["content"],
        pageNumber: data["pageNumber"],
        pageSize: data["pageSize"],
        totalElements: data["totalElements"],
        totalPages: data["totalPages"],
        lastPage: data["lastPage"],
      });

      dispatch({ type: "IS_SUCCESS" });
    } catch (err) {
      console.log(err);
      dispatch({
        type: "IS_ERROR",
        payload: err?.response?.data?.message || "Failed to fetch sellers data",
      });
    }
  };

export const addNewDashboardSeller =
  (sendData, toast, reset, setOpen, setLoader) => async (dispatch) => {
    try {
      setLoader(true);
      await api.post("/auth/signup", sendData);
      reset();
      toast.success("Seller registered successfully!");

      await dispatch(getAllSellersDashboard());
    } catch (err) {
      console.log(err);
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.password ||
          "Internal Server Error"
      );
    } finally {
      setLoader(false);
      setOpen(false);
    }
  };