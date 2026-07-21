const Loading = () => {
  return (
    <div className="masonry-grid w-full py-6">
      {[...Array(8)].map((_, index) => (
        <div
          key={index}
          className="masonry-item rounded-3xl overflow-hidden glass-card p-4 space-y-3"
        >
          <div
            className="skeleton rounded-2xl w-full"
            style={{ height: `${180 + (index % 4) * 40}px` }}
          ></div>
          <div className="skeleton h-4 w-3/4 rounded-md"></div>
          <div className="skeleton h-3 w-1/2 rounded-md"></div>
          <div className="flex items-center gap-2 pt-2">
            <div className="skeleton h-7 w-7 rounded-full"></div>
            <div className="skeleton h-3 w-20 rounded-md"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Loading;
