<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="h-full antialiased">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#2563EB">
        <title inertia>{{ config('app.name', 'Cardio Rehab') }}</title>
        @routes
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="h-full bg-[#F8FAFC] text-[#172554] font-sans overflow-x-hidden selection:bg-[#2563EB]/15 selection:text-[#123D73]">
        @inertia
    </body>
</html>
