import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

const PinContext = createContext();

export const PinsProvider = ({ children }) => {
  const [pins, setPins] = useState([]);
  const [pin, setPin] = useState(null);
  const [loading, setLoading] = useState(false);
  const [singleLoading, setSingleLoading] = useState(false);

  // Fetch all pins
  async function fetchPins() {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/pin/all");
      setPins(data);
    } catch (error) {
      console.error("Error fetching pins:", error);
      toast.error(error.response?.data?.message || "Failed to load pins");
    } finally {
      setLoading(false);
    }
  }

  // Fetch single pin
  async function fetchPin(id) {
    setSingleLoading(true);
    try {
      const { data } = await axios.get(`/api/pin/${id}`);
      setPin(data);
    } catch (error) {
      console.error(`Error fetching pin ${id}:`, error);
      toast.error(error.response?.data?.message || "Failed to load pin details");
    } finally {
      setSingleLoading(false);
    }
  }

  // Add new pin
  async function addPin(formData, setFilePrev, setFile, setTitle, setPinDesc, navigate) {
    setLoading(true);
    try {
      const { data } = await axios.post("/api/pin/new", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(data.message || "Pin created successfully!");
      setFilePrev("");
      setFile("");
      setTitle("");
      setPinDesc("");
      fetchPins();
      navigate("/");
    } catch (error) {
      console.error("Error creating pin:", error);
      toast.error(error.response?.data?.message || "Failed to create pin");
    } finally {
      setLoading(false);
    }
  }

  // Update a pin
  async function updatePin(id, title, pinText, fetchPinFn, setEdit) {
    try {
      const { data } = await axios.put(`/api/pin/${id}`, { title, pin: pinText });
      toast.success(data.message || "Pin updated!");
      if (fetchPinFn) await fetchPinFn(id);
      if (setEdit) setEdit(false);
      fetchPins();
    } catch (error) {
      console.error("Error updating pin:", error);
      toast.error(error.response?.data?.message || "Failed to update pin");
    }
  }

  // Delete a pin
  async function deletePin(id, navigate) {
    try {
      const { data } = await axios.delete(`/api/pin/${id}`);
      toast.success(data.message || "Pin deleted!");
      fetchPins();
      navigate("/");
    } catch (error) {
      console.error("Error deleting pin:", error);
      toast.error(error.response?.data?.message || "Failed to delete pin");
    }
  }

  // Add comment on pin
  async function addComment(id, commentText, setCommentText, fetchPinFn) {
    try {
      const { data } = await axios.post(`/api/pin/comment/${id}`, { comment: commentText });
      toast.success(data.message || "Comment added!");
      setCommentText("");
      if (fetchPinFn) await fetchPinFn(id);
    } catch (error) {
      console.error("Error adding comment:", error);
      toast.error(error.response?.data?.message || "Failed to add comment");
    }
  }

  // Delete comment from pin
  async function deleteComment(id, commentId, fetchPinFn) {
    try {
      const { data } = await axios.delete(`/api/pin/comment/${id}?commentId=${commentId}`);
      toast.success(data.message || "Comment deleted!");
      if (fetchPinFn) await fetchPinFn(id);
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.error(error.response?.data?.message || "Failed to delete comment");
    }
  }

  useEffect(() => {
    fetchPins();
  }, []);

  return (
    <PinContext.Provider
      value={{
        pins,
        pin,
        loading,
        singleLoading,
        fetchPins,
        fetchPin,
        addPin,
        updatePin,
        deletePin,
        addComment,
        deleteComment,
      }}
    >
      {children}
    </PinContext.Provider>
  );
};

export const PinData = () => useContext(PinContext);
export default PinContext;
