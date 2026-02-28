import React, { useRef, useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';

export default function RecordViolation({ violationTypes }) {
    const cameraRef = useRef(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [latitude, setLatitude] = useState(null);
    const [longitude, setLongitude] = useState(null);
    const [locationError, setLocationError] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        vehicle_plate: '',
        vehicle_type: 'car',
        violation_type_id: '',
        violator_name: '',
        violator_contact: '',
        description: '',
        photo_evidence: null,
        latitude: null,
        longitude: null
    });

    // Get current location
    const handleGetLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLatitude(position.coords.latitude);
                    setLongitude(position.coords.longitude);
                    setData({ ...data, latitude: position.coords.latitude, longitude: position.coords.longitude });
                    setLocationError(null);
                },
                (error) => {
                    setLocationError('Unable to get location. Please enable location services.');
                }
            );
        } else {
            setLocationError('Geolocation is not supported by your browser.');
        }
    };

    // Handle photo upload
    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('photo_evidence', file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Handle form submission
    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!photoPreview) {
            alert('Please upload a photo');
            return;
        }

        const formData = new FormData();
        formData.append('vehicle_plate', data.vehicle_plate);
        formData.append('vehicle_type', data.vehicle_type);
        formData.append('violation_type_id', data.violation_type_id);
        formData.append('violator_name', data.violator_name);
        formData.append('violator_contact', data.violator_contact);
        formData.append('description', data.description);
        formData.append('photo_evidence', data.photo_evidence);
        formData.append('latitude', latitude);
        formData.append('longitude', longitude);

        router.post('/violations', formData, {
            forceFormData: true,
            onSuccess: () => {
                alert('Violation recorded successfully!');
            }
        });
    };

    return (
        <>
            <Head title="Record Violation" />

            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-6 lg:p-8">
                {/* Header */}
                <div className="mb-6 sm:mb-8">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Record Violation</h1>
                    <p className="text-gray-600 text-sm sm:text-base">Fill in the details and upload evidence</p>
                </div>

                {/* Form Container */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-4 sm:p-6 lg:p-8">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                            {/* Left Column - Form Fields */}
                            <div>
                                {/* Vehicle Plate */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Vehicle Plate *</label>
                                    <input
                                        type="text"
                                        placeholder="ABC-1234"
                                        value={data.vehicle_plate}
                                        onChange={(e) => setData('vehicle_plate', e.target.value.toUpperCase())}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    />
                                    {errors.vehicle_plate && <p className="text-red-500 text-sm mt-1">{errors.vehicle_plate}</p>}
                                </div>

                                {/* Vehicle Type */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Vehicle Type *</label>
                                    <select
                                        value={data.vehicle_type}
                                        onChange={(e) => setData('vehicle_type', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    >
                                        <option value="motorcycle">Motorcycle</option>
                                        <option value="car">Car</option>
                                        <option value="truck">Truck</option>
                                        <option value="bus">Bus</option>
                                        <option value="van">Van</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                {/* Violation Type */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Violation Type *</label>
                                    <select
                                        value={data.violation_type_id}
                                        onChange={(e) => setData('violation_type_id', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    >
                                        <option value="">-- Select Violation Type --</option>
                                        {violationTypes.map((type) => (
                                            <option key={type.id} value={type.id}>
                                                {type.code} - {type.name} (₱{type.base_fine})
                                            </option>
                                        ))}
                                    </select>
                                    {errors.violation_type_id && <p className="text-red-500 text-sm mt-1">{errors.violation_type_id}</p>}
                                </div>

                                {/* Violator Name */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Violator Name *</label>
                                    <input
                                        type="text"
                                        placeholder="Full name"
                                        value={data.violator_name}
                                        onChange={(e) => setData('violator_name', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    />
                                    {errors.violator_name && <p className="text-red-500 text-sm mt-1">{errors.violator_name}</p>}
                                </div>

                                {/* Violator Contact */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Contact Number *</label>
                                    <input
                                        type="tel"
                                        placeholder="09123456789"
                                        value={data.violator_contact}
                                        onChange={(e) => setData('violator_contact', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    />
                                    {errors.violator_contact && <p className="text-red-500 text-sm mt-1">{errors.violator_contact}</p>}
                                </div>

                                {/* Description */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Description</label>
                                    <textarea
                                        placeholder="Additional details about the violation..."
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        rows="3"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                                    />
                                </div>

                                {/* Location Button */}
                                <div className="mb-6">
                                    <button
                                        type="button"
                                        onClick={handleGetLocation}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                                    >
                                        <span>📍</span>
                                        Get Current Location
                                    </button>
                                    {latitude && longitude && (
                                        <p className="text-sm text-green-600 mt-2">✓ Location captured: {latitude.toFixed(6)}, {longitude.toFixed(6)}</p>
                                    )}
                                    {locationError && <p className="text-sm text-red-600 mt-2">{locationError}</p>}
                                </div>
                            </div>

                            {/* Right Column - Photo Upload */}
                            <div className="flex flex-col">
                                {/* Photo Upload */}
                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">Photo Evidence *</label>
                                    
                                    <div className="relative">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handlePhotoChange}
                                            className="hidden"
                                            ref={cameraRef}
                                        />
                                        
                                        {!photoPreview ? (
                                            <div
                                                onClick={() => cameraRef.current?.click()}
                                                className="border-2 border-dashed border-gray-300 rounded-lg p-6 sm:p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors duration-200"
                                            >
                                                <div className="text-4xl mb-3">📷</div>
                                                <p className="text-gray-900 font-semibold mb-1">Click to upload photo</p>
                                                <p className="text-gray-600 text-sm">or drag and drop</p>
                                                <p className="text-gray-500 text-xs mt-2">JPEG or PNG, max 10MB</p>
                                            </div>
                                        ) : (
                                            <div className="relative">
                                                <img 
                                                    src={photoPreview} 
                                                    alt="Preview" 
                                                    className="w-full h-80 object-cover rounded-lg"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setPhotoPreview(null);
                                                        setData('photo_evidence', null);
                                                    }}
                                                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-2 transition-colors"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    {errors.photo_evidence && <p className="text-red-500 text-sm mt-2">{errors.photo_evidence}</p>}
                                </div>

                                {/* Submit Button */}
                                <div className="mt-auto">
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                                    >
                                        <span>✓</span>
                                        {processing ? 'Recording...' : 'Record Violation'}
                                    </button>
                                    <p className="text-xs text-gray-600 text-center mt-3">All fields marked with * are required</p>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}