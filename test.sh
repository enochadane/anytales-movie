#!/bin/bash

# Set default option to "image"
option=${1:-image}

# Change to the scripts directory
cd scripts

# Process based on the argument
case "$option" in
    "image")
        sh ./embedTextIntoImage.sh
        ;;
    "video")
        sh ./createVideo.sh
        ;;
    *)
        echo "Invalid argument. Use 'image' or 'video'."
        cd ../
        exit 1
        ;;
esac

# Return to the parent directory
cd ../
