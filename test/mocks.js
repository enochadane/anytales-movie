export function getMockEvent() {
  return {
    Records: [
      {
        eventVersion: "2.1",
        eventSource: "aws:s3",
        awsRegion: "us-west-2",
        eventTime: "2024-10-10T17:48:29.277Z",
        eventName: "ObjectCreated:Put",
        userIdentity: { principalId: "AWS:AIDA5FTZFUEH5BU7FZIET" },
        requestParameters: { sourceIPAddress: "184.148.160.169" },
        responseElements: {
          "x-amz-request-id": "182CZ55ZDCGPB8NF",
          "x-amz-id-2":
            "n0XzBly/jXti+hHmcGZjf/LlDzgT4xVtMWn6FiYaIBhCjVtqUOZma+PzMe9PuhbtrumnL/a2BVJ4HNMA0hqQpbOfZdiQPHZj",
        },
        s3: {
          s3SchemaVersion: "1.0",
          configurationId:
            "anytales-movie-dev-createVideo-44dc397e23898fc38db4e88bfdb77969",
          bucket: {
            name: "anytales-movie-dev",
            ownerIdentity: { principalId: "A12B7AHLNWZC1M" },
            arn: "arn:aws:s3:::anytales-movie-dev",
          },
          object: {
            key: "jobs-to-be-done/createVideo/282f71c6-fdea-4905-9c8d-51369c02e27e.json",
            size: 191,
            eTag: "13cfd3f3129373c36232aca8c3219524",
            sequencer: "006708136D2CE20BE3",
          },
        },
      },
    ],
  };
}

export function getMockJob(overridePageEnd = 10) {
  return {
    file_prefix: "page",
    bucket: "anytales-movie-dev",
    storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
    key: "assets/282f71c6-fdea-4905-9c8d-51369c02e27e",
    start_page: 1,
    end_page: overridePageEnd,
    json_details: "details.json",
    title_magick_options: {
      fontSize: 18,
      customFont: "Lora-SemiBold.ttf",      
      padding: 20,
      color: "white",
      backgroundColor: "none",
      wrapTextMaxLength: 140,
      size: 1176,
      gravity: "north",
    },
    page_text_magick_options: {
      fontSize: 16,
      customFont: "Lora-SemiBold.ttf",      
      padding: 20,
      color: "white",
      backgroundColor: "none",
      wrapTextMaxLength: 140,
      size: 1176,
      gravity: "south",
    },
  };
}

export function getMockDetails(overridePageEnd = 10) {
  var details = [
    {
      uuid: "028b446a-6536-4553-8a86-16495ca44658",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 1,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/02fac54b-ed78-4575-a79a-b05525bac26d/Leonardo_Lightning_XL_In_a_vibrant_park_of_Metropolis_9yearold_0.jpg",
      imagePrompt:
        "In a vibrant park of Metropolis, 9-year-old Leo, a tall Caucasian boy with bright blue eyes and messy brown hair, and his fluffy black and white friend, Penny the Penguin, discover a mysterious spaceship.",
      pageText:
        "Once upon a time in a bustling city called Metropolis, a boy named Leo lived with his best friend, Penny the Penguin. Leo had bright blue eyes and short, messy brown hair. Together, they dreamed of exciting adventures and uncovering the secrets of their city. One day, they discovered a mysterious spaceship hidden in a park.",
      title: "Page Title Here",
      createdAt: "2024-10-03 12:22:34+00",
      updatedAt: "2024-10-03 12:22:34+00",
      audiolength: 20.16,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page1.mp3",
    },
    {
      uuid: "3c1f253f-2856-40c1-88cb-b332b4f6066d",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 2,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/187f18b1-5e67-4db4-939d-9615e8d70e30/Leonardo_Lightning_XL_In_a_vibrant_starry_sky_9yearold_Caucasi_0.jpg",
      imagePrompt:
        "In a vibrant, starry sky, 9-year-old Caucasian boy Leo, with bright blue eyes and messy brown hair, excitedly explores a spaceship with Penny the chubby penguin, fluffy black and white feathers ruffled.",
      pageText:
        'Leo exclaimed, "Penny, look at this!" Penny waddled excitedly, her fluffy white and black feathers ruffling. "We should explore it!" They climbed inside the spaceship, and with a press of a button, it roared to life. Suddenly, they zoomed out of Metropolis, heading straight for the stars!',
      title: "2",
      createdAt: "2024-10-03 12:22:34+00",
      updatedAt: "2024-10-03 12:22:34+00",
      audiolength: 17.688,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page2.mp3",
    },
    {
      uuid: "11b1be38-77d3-43b2-8148-648c74edf31c",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 3,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/65866811-8382-46ee-88df-07d16035d86a/Leonardo_Lightning_XL_A_9yearold_Caucasian_boy_named_Leo_with_0.jpg",
      imagePrompt:
        "A 9-year-old Caucasian boy named Leo with bright blue eyes and messy brown hair explores a sparkling ice world filled with glistening sculptures, accompanied by Penny the Penguin's fluffy feathers.",
      pageText:
        'The spaceship soared through the galaxy, passing colorful planets and swirling nebulae. "This is amazing!" Leo shouted. Penny cheered, "Let’s find out what secrets are up here!" As they approached a vibrant ice world, they decided to land and explore the sparkling ice sculptures that glistened in the sunlight.',
      title: "3",
      createdAt: "2024-10-03 12:22:34+00",
      updatedAt: "2024-10-03 12:22:34+00",
      audiolength: 19.32,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page3.mp3",
    },
    {
      uuid: "dd044cfd-5100-4817-892c-4b465b148fb4",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 4,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/999a52d1-e560-40fa-a381-a9be4efcd6c1/Leonardo_Lightning_XL_In_the_enchanting_realm_of_Crystalia_Leo_0.jpg",
      imagePrompt:
        "In the enchanting realm of Crystalia, Leo, a 9-year-old Caucasian boy with bright blue eyes and messy brown hair, stands awe-struck before Nova the Star Fairy, who sparkles with shimmering wings. Behind them looms a magnificent ice castle, glittering under a starlit sky, while Penny the Penguin waddles curiously beside Leo, adding a touch of charm to the mystical scene.",
      pageText:
        'As they ventured deeper, they met Nova the Star Fairy, who twinkled like the stars. "Welcome to Crystalia!" she sang. "You are on a quest for knowledge!" Leo smiled, "Yes! We want to learn about Metropolis." Nova fluttered her shimmering wings and pointed to a giant ice castle. "Seek wisdom within."',
      title: "4",
      createdAt: "2024-10-03 12:22:34+00",
      updatedAt: "2024-10-03 12:22:34+00",
      audiolength: 18.216,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page4.mp3",
    },
    {
      uuid: "eca81d42-bfc0-4aa7-9a30-2724a4d8d085",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 5,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/87087378-a29e-4c9c-9762-27627fd38328/Leonardo_Lightning_XL_In_a_vibrant_forest_clearing_9yearold_Le_0.jpg",
      imagePrompt:
        "In a vibrant forest clearing, 9-year-old Leo, a tall Caucasian boy with bright blue eyes and messy brown hair, stands confidently before Orion the Wise Owl, perched high on a branch, alongside Penny the small, fluffy black and white penguin, with shimmering wings of Nova the Star Fairy glowing nearby, as they engage in a riddle under the dappled sunlight.",
      pageText:
        'Leo and Penny approached the castle. Inside, they met Orion the Wise Owl, who perched on a high branch. "Greetings, young adventurers. What do you seek?" Leo replied, "We want to know about our city’s origins!" Orion nodded. "To learn, you must solve a riddle." The challenge made Leo feel brave and ready.',
      title: "5",
      createdAt: "2024-10-03 12:22:34+00",
      updatedAt: "2024-10-03 12:22:34+00",
      audiolength: 18.6,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page5.mp3",
    },
    {
      uuid: "e24c976c-1f28-4a27-96ff-a2de7bfebaa8",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 6,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/1093b0ed-7887-4db1-abe2-c779c7b77772/Leonardo_Lightning_XL_In_a_vibrant_mountain_landscape_9yearold_0.jpg",
      imagePrompt:
        "In a vibrant mountain landscape, 9-year-old Leo, a tall Caucasian boy with bright blue eyes and messy brown hair, stands with Penny the Penguin, clapping excitedly, while Orion the Wise Owl watches, perched above.",
      pageText:
        '"What has roots that nobody sees, is taller than trees, up, up it goes, and never slows?" Orion asked. Leo thought hard. "Is it a mountain?" he guessed. Orion’s wise eyes sparkled. "Correct! The mountains are part of Metropolis’s foundation. Your origins are tied to them!" Penny clapped her flippers in excitement.',
      title: "",
      createdAt: "2024-10-03 12:22:35+00",
      updatedAt: "2024-10-03 12:22:35+00",
      audiolength: 19.104,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page6.mp3",
    },
    {
      uuid: "10af8cf3-cb95-4014-a70f-3c92e522c46d",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 7,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/d659ac7a-d8b5-4271-9088-a029079dc35c/Leonardo_Lightning_XL_In_a_vibrant_spaceship_9yearold_Leo_a_Ca_0.jpg",
      imagePrompt:
        "In a vibrant spaceship, 9-year-old Leo, a Caucasian boy with fair skin and bright blue eyes, reads a star map. Beside him, Penny the Penguin flaps her wings, while Nova the Star Fairy glows, guiding them through the glowing starry realm, with twinkling stars illuminating their path.",
      pageText:
        'Grateful for the wisdom they received, Leo and Penny decided to continue their journey. Nova offered to guide them, saying, "Follow me to the Glowing Starry Realm!" They stepped back into the spaceship, and with a whoosh, they were off! The stars danced around them, filling the ship with light.',
      title: "",
      createdAt: "2024-10-03 12:22:35+00",
      updatedAt: "2024-10-03 12:22:35+00",
      audiolength: 18.024,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page7.mp3",
    },
    {
      uuid: "013d1505-78fc-4767-b10b-2792b28e65d2",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 8,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/956d893f-7638-4bdb-9a1d-a9ea786e93c0/Leonardo_Lightning_XL_In_a_shimmering_Starry_Realm_9yearold_Ca_0.jpg",
      imagePrompt:
        "In a shimmering Starry Realm, 9-year-old Caucasian boy Leo, with bright blue eyes and messy brown hair, opens a glowing treasure chest with Penny the Penguin, a fluffy friend, and Nova the Star Fairy, sparkling with excitement.",
      pageText:
        'As they arrived in the Starry Realm, everything shimmered and sparkled. They found a treasure chest glowing at the center. "What could be inside?" Leo wondered. Together, they opened it to discover a beautiful star crystal with the map of Metropolis! It showed all the hidden histories of their city.',
      title: "",
      createdAt: "2024-10-03 12:22:35+00",
      updatedAt: "2024-10-03 12:22:35+00",
      audiolength: 18.648,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page8.mp3",
    },
    {
      uuid: "98364e62-1913-44e5-8082-d1aada650f69",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 9,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/690a095b-6c6d-4477-a4a1-aff1527cca08/Leonardo_Lightning_XL_Leo_a_9yearold_Caucasian_boy_with_bright_0.jpg",
      imagePrompt:
        "Leo, a 9-year-old Caucasian boy with bright blue eyes and messy brown hair, excitedly stands beside Penny the Penguin, Nova the Star Fairy, and Orion the Wise Owl, ready to embark home to Metropolis, vibrant stars illuminating the cosmic landscape.",
      pageText:
        '"We must share this with everyone in Metropolis!" Leo said, his heart filled with excitement. Penny nodded, "It’s so important!" With Nova and Orion by their side, they traveled back to their spaceship. "Let’s go home," Leo concluded, ready to inspire their friends with the secrets they had discovered.',
      title: "",
      createdAt: "2024-10-03 12:22:35+00",
      updatedAt: "2024-10-03 12:22:35+00",
      audiolength: 18.432,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page9.mp3",
    },
    {
      uuid: "09ee6353-42a7-4a05-96f5-a66c4687f498",
      storyUuid: "282f71c6-fdea-4905-9c8d-51369c02e27e",
      pageNum: 10,
      imgUrl:
        "https://cdn.leonardo.ai/users/311dee2d-d58b-4a58-934e-d39aab935fe0/generations/67d4a8f5-2666-4097-965d-a71bf2e2f7db/Leonardo_Lightning_XL_In_bright_Metropolis_nineyearold_Leo_wit_0.jpg",
      imagePrompt:
        "In bright Metropolis, nine-year-old Leo, with fair skin and bright blue eyes, stands proudly in casual explorer attire beside Penny the Penguin. Vibrant skyscrapers rise in the background as they share their tale, flanked by Nova the Star Fairy, glowing softly, and Orion the Wise Owl, perched nearby, his wise eyes observing the joyful moment.",
      pageText:
        'As they landed in Metropolis, Leo and Penny shouted, "We’ve learned much about our origins!" Their friends gathered around, eager to hear their tale. Friends, bravery, and knowledge—they realized these were the most important treasures of all. Leo smiled, proud of the adventure they had shared. Together, they cherished their origins forever.',
      title: "",
      createdAt: "2024-10-03 12:22:35+00",
      updatedAt: "2024-10-03 12:22:35+00",
      audiolength: 21.096,
      timestamps: "",
      audiourl:
        "https://anytalesdev-stories.s3.us-west-2.amazonaws.com/282f71c6-fdea-4905-9c8d-51369c02e27e/page10.mp3",
    },
  ];

  return details.slice(0, overridePageEnd);
}
