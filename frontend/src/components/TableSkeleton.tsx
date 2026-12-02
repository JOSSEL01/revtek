export function TableSkeleton() {
  return (
    <div className="w-full animate-pulse bg-[#121212]">
      {/* Cabecera */}
      <div className="flex border-b border-[#2a2a2a] bg-[#1a1a1a] px-3 sm:px-4 py-3 gap-3 sm:gap-4">
        <div className="h-3.5 bg-[#2a2a2a] rounded w-1/4"></div>
        <div className="h-3.5 bg-[#2a2a2a] rounded w-1/4"></div>
        <div className="h-3.5 bg-[#2a2a2a] rounded w-1/4 hidden sm:block"></div>
        <div className="h-3.5 bg-[#2a2a2a] rounded w-1/4 ml-auto"></div>
      </div>
      
      {/* Filas */}
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center px-3 sm:px-4 py-3.5 sm:py-4 gap-3 sm:gap-4 border-b border-[#2a2a2a]/70">
          <div className="flex items-center gap-3 w-2/5 sm:w-1/3 min-w-0">
            <div className="h-9 w-9 sm:h-10 sm:w-10 bg-[#1f1f1f] border border-[#2a2a2a] rounded-md shrink-0"></div>
            <div className="space-y-2 flex-1 min-w-0">
              <div className="h-3.5 bg-[#1f1f1f] rounded w-3/4"></div>
              <div className="h-2.5 bg-[#1a1a1a] rounded w-1/2"></div>
            </div>
          </div>
          <div className="flex items-center w-1/3">
            <div className="h-3.5 bg-[#1f1f1f] rounded w-2/3"></div>
          </div>
          <div className="hidden sm:flex items-center w-1/4">
            <div className="h-5 bg-[#1f1f1f] rounded w-20"></div>
          </div>
          <div className="flex justify-end gap-2 w-1/5 sm:w-auto ml-auto shrink-0">
            <div className="h-7 w-7 bg-[#1f1f1f] rounded"></div>
            <div className="h-7 w-7 bg-[#1f1f1f] rounded hidden xs:block sm:block"></div>
          </div>
        </div>
      ))}
    </div>
  );
}