import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

export const UpdateMedia = ({ media }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!media || media.length === 0) return null;

  const handleOpenLightbox = (index) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const handleCloseLightbox = () => {
    setLightboxOpen(false);
    document.body.style.overflow = 'unset';
  };

  const nextMedia = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % media.length);
  };

  const prevMedia = (e) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + media.length) % media.length);
  };

  const renderThumbnail = (item, index, isMain = false) => {
    if (item.type === 'video') {
      return (
        <div
          key={index}
          className={`relative group cursor-pointer overflow-hidden rounded-lg bg-[#0A0A0A] border border-gray-800 hover:border-gray-600 transition-colors ${
            isMain ? 'aspect-video w-full' : 'aspect-video w-32 flex-shrink-0'
          }`}
          onClick={() => handleOpenLightbox(index)}
        >
          <video
            src={item.src}
            poster={item.poster}
            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
            muted
            playsInline
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-60 mix-blend-multiply group-hover:opacity-40 transition-opacity duration-300 pointer-events-none"></div>
          <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(10,10,10,0.8)] pointer-events-none"></div>
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-transparent transition-colors">
            <div className="w-12 h-12 bg-black/60 rounded-full flex items-center justify-center text-white backdrop-blur-sm border border-gray-700">
               <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        key={index}
        className={`relative group cursor-pointer overflow-hidden rounded-lg bg-[#0A0A0A] border border-gray-800 hover:border-gray-600 transition-colors ${
          isMain ? 'aspect-video w-full' : 'aspect-video w-32 flex-shrink-0'
        }`}
        onClick={() => handleOpenLightbox(index)}
      >
        <img
          src={item.src}
          alt={item.alt || 'Update media'}
          loading="lazy"
          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-60 mix-blend-multiply group-hover:opacity-40 transition-opacity duration-300 pointer-events-none"></div>
        <div className="absolute inset-0 shadow-[inset_0_0_20px_rgba(10,10,10,0.8)] pointer-events-none"></div>
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/60 p-1.5 rounded-md backdrop-blur-sm border border-gray-700 text-white">
          <Maximize2 size={16} />
        </div>
      </div>
    );
  };

  return (
    <div className="mt-6 mb-6">
      {/* Featured / First Media */}
      {renderThumbnail(media[0], 0, true)}

      {/* Media Gallery (if more than 1) */}
      {media.length > 1 && (
        <div className="flex gap-3 mt-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
          {media.slice(1).map((item, index) => renderThumbnail(item, index + 1))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl animate-in fade-in duration-200">
          <button
            onClick={handleCloseLightbox}
            className="absolute top-6 right-6 text-gray-400 hover:text-white bg-black/50 p-2 rounded-full transition-colors z-50"
          >
            <X size={24} />
          </button>

          {media.length > 1 && (
            <>
              <button
                onClick={prevMedia}
                className="absolute left-6 text-gray-400 hover:text-white bg-black/50 p-3 rounded-full transition-colors z-50"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={nextMedia}
                className="absolute right-6 text-gray-400 hover:text-white bg-black/50 p-3 rounded-full transition-colors z-50"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <div className="w-full max-w-6xl max-h-[90vh] px-4 md:px-12 flex items-center justify-center relative">
            {media[currentIndex].type === 'video' ? (
              <video
                src={media[currentIndex].src}
                poster={media[currentIndex].poster}
                controls
                autoPlay
                className="max-w-full max-h-[85vh] rounded-lg shadow-2xl"
              />
            ) : (
              <img
                src={media[currentIndex].src}
                alt={media[currentIndex].alt || 'Update media'}
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
              />
            )}
            
            {media[currentIndex].caption && (
               <div className="absolute bottom-[-40px] text-gray-400 text-sm text-center w-full">
                 {media[currentIndex].caption}
               </div>
            )}
          </div>
          
          {media.length > 1 && (
             <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-gray-500 text-sm font-medium bg-black/50 px-4 py-1.5 rounded-full">
               {currentIndex + 1} / {media.length}
             </div>
          )}
        </div>
      )}
    </div>
  );
};
