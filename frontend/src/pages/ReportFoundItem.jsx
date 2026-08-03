import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { itemService } from '../services/itemService';
import {
  PackageSearch, MapPin, Calendar, Tag, FileText, Upload, X,
  CheckCircle2, AlertCircle, ArrowLeft, ImagePlus, Building2
} from 'lucide-react';

const CATEGORIES = [
  'Electronics', 'Wallet / Purse', 'Keys', 'Clothing', 'Bags / Backpacks',
  'Books / Stationery', 'Jewellery', 'ID / Documents', 'Glasses / Eyewear',
  'Sports Equipment', 'Umbrella', 'Other'
];

export default function ReportFoundItem() {
  const navigate = useNavigate();
  const [preview, setPreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [success, setSuccess] = useState(false);
  const [matchInfo, setMatchInfo] = useState(null);
  const [apiError, setApiError] = useState('');
  const fileInputRef = useRef(null);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setPreview(null);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onSubmit = async (data) => {
    setApiError('');
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('category', data.category);
      formData.append('description', data.description);
      formData.append('location', data.location);
      if (data.collection_point) formData.append('collection_point', data.collection_point);
      if (data.date_found) formData.append('date_found', new Date(data.date_found).toISOString());
      if (imageFile) formData.append('image', imageFile);

      await itemService.reportFoundItem(formData);
      setSuccess(true);
      reset();
      setPreview(null);
      setImageFile(null);
    } catch (err) {
      setApiError(err.message || 'Failed to submit. Please try again.');
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="glass-panel rounded-3xl border border-emerald-500/30 p-10 text-center shadow-2xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 mb-6">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Report Submitted!</h2>
          <p className="text-slate-400 text-sm mb-2">
            Thank you for reporting this found item! Our AI has scanned all active lost item reports for a potential match.
          </p>
          <p className="text-slate-500 text-xs mb-6">
            If a match is found, the owner will receive an automatic email notification with your collection point details.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setSuccess(false)}
              className="px-5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-sm font-medium transition"
            >
              Report Another
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold transition hover:opacity-90"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <PackageSearch className="w-5 h-5 text-emerald-400" />
            </div>
            Report Found Item
          </h1>
          <p className="text-slate-400 text-sm ml-12">Found something? Help reunite it with its owner. The AI will search for matches automatically.</p>
        </div>
      </div>

      {apiError && (
        <div className="flex items-start gap-3 p-4 mb-5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="glass-panel rounded-3xl border border-slate-800/80 p-8 space-y-6">
          {/* Item Name & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Item Name *</label>
              <div className="relative">
                <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="found-title"
                  type="text"
                  placeholder="e.g. Black Wallet"
                  {...register('title', { required: 'Item name is required' })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition"
                />
              </div>
              {errors.title && <p className="mt-1.5 text-xs text-red-400">{errors.title.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Category *</label>
              <div className="relative">
                <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <select
                  id="found-category"
                  {...register('category', { required: 'Please select a category' })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition appearance-none"
                >
                  <option value="">Select category…</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {errors.category && <p className="mt-1.5 text-xs text-red-400">{errors.category.message}</p>}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description *</label>
            <textarea
              id="found-description"
              rows={4}
              placeholder="Describe the item in detail: color, brand, size, any markings, contents found, condition…"
              {...register('description', { required: 'Description is required', minLength: { value: 10, message: 'Please provide more detail (min 10 chars)' } })}
              className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition resize-none"
            />
            {errors.description && <p className="mt-1.5 text-xs text-red-400">{errors.description.message}</p>}
          </div>

          {/* Location & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location Found *</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="found-location"
                  type="text"
                  placeholder="e.g. Cafeteria"
                  {...register('location', { required: 'Location is required' })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition"
                />
              </div>
              {errors.location && <p className="mt-1.5 text-xs text-red-400">{errors.location.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Date Found</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="found-date"
                  type="date"
                  {...register('date_found')}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition [color-scheme:dark]"
                />
              </div>
            </div>
          </div>

          {/* Collection Point */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Collection Point</label>
            <div className="relative">
              <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="found-collection-point"
                type="text"
                placeholder="e.g. Security Desk, Block A — where can the owner collect it?"
                {...register('collection_point')}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500/60 transition"
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">This will be included in the owner's notification email.</p>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Upload Image (Recommended)</label>
            {preview ? (
              <div className="relative w-fit">
                <img src={preview} alt="Preview" className="h-40 w-auto rounded-xl border border-slate-700 object-cover" />
                <button type="button" onClick={removeImage} className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition shadow">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="found-image"
                className="flex flex-col items-center justify-center w-full h-36 rounded-xl border-2 border-dashed border-slate-700 hover:border-emerald-500/60 bg-slate-800/30 cursor-pointer transition group"
              >
                <ImagePlus className="w-8 h-8 text-slate-600 group-hover:text-emerald-400 transition mb-2" />
                <p className="text-sm text-slate-500 group-hover:text-slate-300 transition">Click to upload or drag & drop</p>
                <p className="text-xs text-slate-600 mt-1">JPG, PNG, WEBP up to 10MB</p>
                <input id="found-image" ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
            )}
          </div>

          {/* Submit */}
          <button
            id="found-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-500/25 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting &amp; Running AI…</>
            ) : (
              <><Upload className="w-4 h-4" /> Submit Found Item Report</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
