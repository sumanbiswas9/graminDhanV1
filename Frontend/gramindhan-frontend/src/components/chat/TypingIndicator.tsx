const TypingIndicator = () => {
  return (
    <div className="flex bg-white rounded-2xl rounded-bl-sm p-4 w-fit shadow-sm border border-gray-100 max-w-[80%] my-2">
      <div className="flex gap-1.5 items-center justify-center h-4">
        <div
          className="w-2 h-2 rounded-full bg-primaryLight"
          style={{ animation: 'bounce 0.6s infinite ease-in-out' }}
        />
        <div
          className="w-2 h-2 rounded-full bg-primaryLight"
          style={{ animation: 'bounce 0.6s infinite ease-in-out 0.2s' }}
        />
        <div
          className="w-2 h-2 rounded-full bg-primaryLight"
          style={{ animation: 'bounce 0.6s infinite ease-in-out 0.4s' }}
        />
      </div>
    </div>
  );
};

export default TypingIndicator;
